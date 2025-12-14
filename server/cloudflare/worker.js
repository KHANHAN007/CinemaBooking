import { VNPay, dateFormat as vnpayDateFormat, getDateInGMT7 } from './vnpay-adapter.js';
import { sendEmail, getVerificationEmailTemplate, getPaymentConfirmationEmailTemplate } from './email-service.js';

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const path = url.pathname;
        const method = request.method;

        // CORS headers
        const corsHeaders = {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        };

        // Handle preflight
        if (method === 'OPTIONS') {
            return new Response(null, { headers: corsHeaders });
        }

        try {
            // Router
            const router = {
                // Health check
                'GET /health': () => handleHealth(),

                // Movies
                'GET /api/movies': () => getMovies(env, url),
                'GET /api/movies/:id': () => getMovieById(env, path),
                'POST /api/movies': () => createMovie(env, request),
                'PATCH /api/movies/:id': () => updateMovie(env, path, request),
                'DELETE /api/movies/:id': () => deleteMovie(env, path),

                // Banners
                'GET /api/banners': () => getBanners(env, url),
                'GET /api/banners/:id': () => getBannerById(env, path),
                'POST /api/banners': () => createBanner(env, request),
                'PATCH /api/banners/:id': () => updateBanner(env, path, request),
                'DELETE /api/banners/:id': () => deleteBanner(env, path),

                // Screens
                'GET /api/screens': () => getScreens(env, url),
                'GET /api/screens/:id': () => getScreenById(env, path),
                'POST /api/screens': () => createScreen(env, request),
                'PATCH /api/screens/:id': () => updateScreen(env, path, request),
                'DELETE /api/screens/:id': () => deleteScreen(env, path),

                // Showtimes
                'GET /api/showtimes': () => getShowtimes(env, url),
                'GET /api/showtimes/movie/:id': () => getShowtimesByMovie(env, path, url),
                'GET /api/showtimes/:id': () => getShowtimeById(env, path),
                'GET /api/showtimes/:id/booked-seats': () => getBookedSeats(env, path),
                'GET /api/showtimes/:id/pricing': () => getShowtimePricing(env, path),
                'POST /api/showtimes': () => createShowtime(env, request),

                // Bookings
                'GET /api/bookings': () => getBookings(env, url),
                'POST /api/bookings': () => createBooking(env, request),
                'POST /api/bookings/validate': () => validateBooking(env, request),
                'PATCH /api/bookings/:id': () => updateBooking(env, request, path),
                'POST /api/bookings/:id/cancel': () => cancelBooking(env, request, path),
                'GET /api/bookings/statistics': () => getBookingStatistics(env, url),

                // Auth
                'POST /api/auth/login': () => handleLogin(env, request),
                'POST /api/auth/register': () => handleRegister(env, request),
                'GET /api/auth/verify-email': () => verifyEmail(env, url),

                // Users
                'GET /api/users': () => getUsers(env, url),
                'GET /api/users/:id': () => getUserById(env, path),
                'PATCH /api/users/:id': () => updateUser(env, path, request),
                'DELETE /api/users/:id': () => deleteUser(env, path),

                // News
                'GET /api/news': () => getNews(env, url),
                'GET /api/news/:id': () => getNewsById(env, path),
                'POST /api/news': () => createNews(env, request),
                'PATCH /api/news/:id': () => updateNews(env, path, request),
                'DELETE /api/news/:id': () => deleteNews(env, path),

                // Promotions
                'GET /api/promotions': () => getPromotions(env, url),
                'GET /api/promotions/:id': () => getPromotionById(env, path),
                'POST /api/promotions': () => createPromotion(env, request),
                'PATCH /api/promotions/:id': () => updatePromotion(env, path, request),
                'DELETE /api/promotions/:id': () => deletePromotion(env, path),

                // Genres
                'GET /api/genres': () => getGenres(env, url),
                'GET /api/genres/:id': () => getGenreById(env, path),
                'POST /api/genres': () => createGenre(env, request),
                'PATCH /api/genres/:id': () => updateGenre(env, path, request),
                'DELETE /api/genres/:id': () => deleteGenre(env, path),

                // Ratings
                'GET /api/ratings': () => getRatings(env, url),
                'GET /api/movies/:id/ratings': () => getMovieRatings(env, path),
                'POST /api/ratings': () => createRating(env, request),

                // Seat Locks
                'POST /api/seats/lock': () => lockSeats(env, request),
                'POST /api/seats/unlock': () => unlockSeats(env, request),
                'GET /api/seats/status': () => getSeatStatus(env, url),

                // VNPay Payment
                'POST /api/payment/vnpay/create': () => createVNPayPayment(env, request),
                'GET /api/payment/vnpay/callback': () => handleVNPayCallback(env, url),

                // QR Code & Tickets
                'GET /api/bookings/:id/qr': () => generateQRCode(env, path),
                'GET /api/bookings/:id/ticket': () => getBookingTicket(env, path),
                'GET /api/tickets/verify/:code': () => verifyTicket(env, path),
                'POST /api/tickets/use/:code': () => markTicketAsUsed(env, request, path),

                // Image Upload
                'POST /api/upload': () => handleUpload(env, request),
            };

            // Match route
            for (const [routePattern, handler] of Object.entries(router)) {
                const [routeMethod, routePath] = routePattern.split(' ');
                if (method === routeMethod && matchPath(path, routePath)) {
                    const response = await handler();
                    return new Response(JSON.stringify(response), {
                        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                    });
                }
            }

            return new Response(JSON.stringify({ error: 'Not Found' }), {
                status: 404,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        } catch (error) {
            return new Response(JSON.stringify({ error: error.message }), {
                status: 500,
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            });
        }
    },

    // Scheduled event handler for cleanup tasks
    async scheduled(event, env, ctx) {
        // Clean up expired seat locks every run
        await cleanupExpiredLocks(env);
    },
};

// Helper functions

function matchPath(actual, pattern) {
    if (!pattern.includes(':')) {
        return actual === pattern;
    }
    const actualParts = actual.split('/');
    const patternParts = pattern.split('/');
    if (actualParts.length !== patternParts.length) return false;
    return patternParts.every((part, i) => part.startsWith(':') || part === actualParts[i]);
}

function extractId(path) {
    const parts = path.split('/');
    return parts[parts.length - 1];
}

// Transform database rows to camelCase format
function transformMovie(movie) {
    if (!movie) return null;

    // Parse cast - handle both string and JSON array
    let castArray = [];
    if (movie.cast) {
        try {
            // Try parse as JSON first
            castArray = JSON.parse(movie.cast);
        } catch {
            // If not JSON, split by comma
            castArray = movie.cast.split(',').map(c => c.trim());
        }
    }

    // Parse genre_ids
    let genreIdsArray = [];
    if (movie.genre_ids) {
        try {
            genreIdsArray = JSON.parse(movie.genre_ids);
        } catch {
            genreIdsArray = movie.genre_ids.split(',').map(g => parseInt(g.trim()));
        }
    }

    return {
        id: movie.id,
        title: movie.title,
        englishTitle: movie.english_title,
        description: movie.description,
        director: movie.director,
        cast: castArray,
        genreIds: genreIdsArray,
        duration: movie.duration,
        releaseDate: movie.release_date,
        rating: movie.rating,
        language: movie.language,
        poster: movie.poster_url,
        banner: movie.banner_url,
        logo: movie.logo_url,
        trailer: movie.trailer_url,
        status: movie.status,
        screeningFormat: movie.format || '2D',
        ageRating: movie.age_rating || 'P',
        views: movie.views || 0,
        createdAt: movie.created_at,
        updatedAt: movie.updated_at,
    };
}

function transformScreen(screen) {
    if (!screen) return null;

    let seatLayout = null;
    if (screen.seat_layout) {
        try {
            seatLayout = JSON.parse(screen.seat_layout);
        } catch (e) {
            seatLayout = null;
        }
    }

    return {
        id: screen.id,
        name: screen.name,
        screenType: screen.screen_type,
        totalSeats: screen.total_seats,
        seatLayout: seatLayout,
        status: screen.status,
        createdAt: screen.created_at,
        updatedAt: screen.updated_at,
    };
}

function transformShowtime(showtime) {
    if (!showtime) return null;

    // Parse pricing multipliers for seat types
    let seatMultipliers = { standard: 1.0, vip: 1.2, couple: 1.3 };
    try {
        if (showtime.pricing) {
            seatMultipliers = JSON.parse(showtime.pricing);
        }
    } catch (e) {
        console.error('Error parsing pricing:', e);
    }

    // Calculate base price with screen and time multipliers
    let basePrice = showtime.price || 70000;
    const screenMultiplier = getScreenMultiplier(showtime.screen_type);
    const timeMultiplier = getTimeSlotMultiplier(showtime.show_time);

    // Apply screen and time multipliers to base price
    const adjustedBasePrice = Math.round(basePrice * screenMultiplier * timeMultiplier);

    // Calculate actual prices for each seat type
    const prices = {
        standard: Math.round(adjustedBasePrice * seatMultipliers.standard),
        vip: Math.round(adjustedBasePrice * seatMultipliers.vip),
        couple: Math.round(adjustedBasePrice * seatMultipliers.couple),
    };

    return {
        id: showtime.id,
        movieId: showtime.movie_id,
        movieTitle: showtime.movie_title,
        posterUrl: showtime.poster_url,
        duration: showtime.duration,
        rating: showtime.rating,
        screenId: showtime.screen_id,
        screenName: showtime.screen_name,
        screenType: showtime.screen_type,
        totalSeats: showtime.total_seats,
        showDate: showtime.show_date,
        showTime: showtime.show_time,
        format: showtime.format || '2D',
        language: showtime.language || 'Phụ đề Việt',
        price: showtime.price,
        basePrice: adjustedBasePrice, // Price after screen & time adjustment
        screenMultiplier: screenMultiplier,
        timeMultiplier: timeMultiplier,
        timeSlot: getTimeSlotName(showtime.show_time),
        pricing: seatMultipliers,
        prices: prices,
        availableSeats: showtime.available_seats,
        status: showtime.status,
        createdAt: showtime.created_at,
        updatedAt: showtime.updated_at,
        // Aliases for backward compatibility
        date: showtime.show_date,
        time: showtime.show_time,
    };
}

function transformBooking(booking) {
    if (!booking) return null;
    return {
        id: booking.id,
        userId: booking.user_id,
        showtimeId: booking.showtime_id,
        showDate: booking.show_date,
        showTime: booking.show_time,
        movieTitle: booking.movie_title,
        posterUrl: booking.poster_url,
        screenName: booking.screen_name,
        seats: booking.seats ? JSON.parse(booking.seats) : [],
        totalPrice: booking.total_price,
        bookingStatus: booking.booking_status,
        paymentStatus: booking.payment_status,
        bookingCode: booking.booking_code,
        qrCode: booking.qr_code,
        isUsed: booking.is_used,
        createdAt: booking.created_at,
        updatedAt: booking.updated_at,
    };
}

function transformBanner(banner) {
    if (!banner) return null;
    return {
        id: banner.id,
        type: banner.type,
        title: banner.title,
        image: banner.image_url,
        link: banner.link,
        movieId: banner.movie_id,
        displayOrder: banner.display_order,
        status: banner.status,
        createdAt: banner.created_at,
    };
}

function transformNews(news) {
    if (!news) return null;
    return {
        id: news.id,
        title: news.title,
        slug: news.slug,
        summary: news.summary,
        content: news.content,
        author: news.author,
        category: news.category,
        image: news.image_url,
        publishDate: news.publish_date,
        status: news.status,
        createdAt: news.created_at,
    };
}

function transformPromotion(promotion) {
    if (!promotion) return null;
    return {
        id: promotion.id,
        title: promotion.title,
        description: promotion.description,
        discount: promotion.discount,
        discountType: promotion.discount_type,
        validFrom: promotion.valid_from,
        validTo: promotion.valid_to,
        image: promotion.image_url,
        status: promotion.status,
        createdAt: promotion.created_at,
    };
}

function transformUser(user) {
    if (!user) return null;
    return {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        phone: user.phone,
        avatar: user.avatar,
        dateOfBirth: user.date_of_birth,
        role: user.role,
        status: user.status,
        emailVerified: user.email_verified === 1,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
    };
}

function transformGenre(genre) {
    if (!genre) return null;
    return {
        id: genre.id,
        name: genre.name,
        slug: genre.slug,
        description: genre.description,
    };
}

function transformRating(rating) {
    if (!rating) return null;
    return {
        id: rating.id,
        movieId: rating.movie_id,
        movieTitle: rating.movie_title,
        userId: rating.user_id,
        rating: rating.rating,
        review: rating.review,
        createdAt: rating.created_at,
    };
}

// Health check
async function handleHealth() {
    return {
        status: 'ok',
        timestamp: new Date().toISOString(),
    };
}

// Movies handlers
async function getMovies(env, url) {
    const { searchParams } = url;
    const status = searchParams.get('status');

    let query = 'SELECT * FROM movies';
    const params = [];

    if (status) {
        query += ' WHERE status = ?';
        params.push(status);
    }

    query += ' ORDER BY created_at DESC';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return results.map(transformMovie);
}

async function getMovieById(env, path) {
    const id = extractId(path);
    const result = await env.DB.prepare('SELECT * FROM movies WHERE id = ?').bind(id).first();
    if (!result) throw new Error('Movie not found');
    return transformMovie(result);
}

async function createMovie(env, request) {
    const data = await request.json();
    const result = await env.DB.prepare(`
		INSERT INTO movies (title, english_title, description, director, cast, genre_ids, 
			duration, release_date, rating, language, poster_url, banner_url, logo_url, trailer_url, status)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`).bind(
        data.title,
        data.englishTitle,
        data.description,
        data.director,
        JSON.stringify(data.cast),
        JSON.stringify(data.genreIds),
        data.duration,
        data.releaseDate,
        data.rating,
        data.language,
        data.poster,
        data.banner,
        data.logo,
        data.trailer,
        data.status
    ).run();

    return { id: result.meta.last_row_id, ...data };
}

async function updateMovie(env, path, request) {
    const id = extractId(path);
    const data = await request.json();

    await env.DB.prepare(`
		UPDATE movies SET 
			title = COALESCE(?, title),
			description = COALESCE(?, description),
			poster_url = COALESCE(?, poster_url),
			banner_url = COALESCE(?, banner_url),
			logo_url = COALESCE(?, logo_url),
			trailer_url = COALESCE(?, trailer_url),
			status = COALESCE(?, status),
			updated_at = CURRENT_TIMESTAMP
		WHERE id = ?
	`).bind(data.title, data.description, data.poster, data.banner, data.logo, data.trailer, data.status, id).run();

    return { id, ...data };
}

async function deleteMovie(env, path) {
    const id = extractId(path);
    await env.DB.prepare('DELETE FROM movies WHERE id = ?').bind(id).run();
    return { success: true };
}

// Banners handlers
async function getBanners(env, url) {
    const { searchParams } = url;
    const status = searchParams.get('status');

    let query = 'SELECT * FROM banners';
    const params = [];

    if (status) {
        query += ' WHERE status = ?';
        params.push(status);
    }

    query += ' ORDER BY display_order ASC';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return results.map(transformBanner);
}

async function getBannerById(env, path) {
    const id = extractId(path);
    const result = await env.DB.prepare('SELECT * FROM banners WHERE id = ?').bind(id).first();
    if (!result) throw new Error('Banner not found');
    return transformBanner(result);
}

async function createBanner(env, request) {
    const data = await request.json();
    const result = await env.DB.prepare(`
		INSERT INTO banners (type, title, image_url, link, movie_id, display_order, status)
		VALUES (?, ?, ?, ?, ?, ?, ?)
	`).bind(
        data.type,
        data.title,
        data.image,
        data.link,
        data.movieId,
        data.order,
        data.status
    ).run();

    return { id: result.meta.last_row_id, ...data };
}

async function updateBanner(env, path, request) {
    const id = extractId(path);
    const data = await request.json();

    await env.DB.prepare(`
		UPDATE banners SET 
			title = COALESCE(?, title),
			image_url = COALESCE(?, image_url),
			status = COALESCE(?, status),
			display_order = COALESCE(?, display_order)
		WHERE id = ?
	`).bind(data.title, data.image, data.status, data.order, id).run();

    return { id, ...data };
}

async function deleteBanner(env, path) {
    const id = extractId(path);
    await env.DB.prepare('DELETE FROM banners WHERE id = ?').bind(id).run();
    return { success: true };
}

// Image upload handler
async function handleUpload(env, request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file');
        const folder = formData.get('folder') || 'general';
        const entityType = formData.get('entityType'); // movie, theater, user, banner, news, promotion
        const entityId = formData.get('entityId');
        const fieldName = formData.get('fieldName'); // poster_url, banner_url, image_url, avatar

        if (!file) throw new Error('No file provided');

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'image/gif'];
        if (!allowedTypes.includes(file.type)) {
            throw new Error('Invalid file type. Only images allowed.');
        }

        // Validate file size (max 5MB)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            throw new Error('File too large. Maximum 5MB allowed.');
        }

        // Generate unique filename
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substring(2, 8);
        const ext = file.name.split('.').pop();
        const filename = `${folder}/${timestamp}-${randomStr}.${ext}`;

        // Upload to R2
        await env.R2_BUCKET.put(filename, file.stream(), {
            httpMetadata: {
                contentType: file.type,
            },
        });

        // Generate public URL
        const publicUrl = `${env.R2_PUBLIC_URL || 'https://pub-your-bucket.r2.dev'}/${filename}`;

        // Update D1 database if entityType and entityId provided
        if (entityType && entityId && fieldName) {
            await updateImageUrl(env, entityType, entityId, fieldName, publicUrl);
        }

        return {
            success: true,
            url: publicUrl,
            filename: filename,
            size: file.size,
            type: file.type,
        };
    } catch (error) {
        throw new Error(`Upload failed: ${error.message}`);
    }
}

// Helper function to update image URL in D1
async function updateImageUrl(env, entityType, entityId, fieldName, imageUrl) {
    const tableMap = {
        'movie': { table: 'movies', field: fieldName }, // poster_url, banner_url, or logo_url
        'theater': { table: 'theaters', field: 'image_url' },
        'user': { table: 'users', field: 'avatar' },
        'banner': { table: 'banners', field: 'image_url' },
        'news': { table: 'news', field: 'image_url' },
        'promotion': { table: 'promotions', field: 'image_url' },
    };

    const config = tableMap[entityType];
    if (!config) {
        throw new Error(`Invalid entity type: ${entityType}`);
    }

    const query = `UPDATE ${config.table} SET ${config.field} = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    await env.DB.prepare(query).bind(imageUrl, entityId).run();

    return { updated: true, table: config.table, field: config.field };
}

// Auth handlers (simplified)
async function handleLogin(env, request) {
    const { email, password } = await request.json();
    const user = await env.DB.prepare('SELECT * FROM users WHERE email = ? AND password = ?')
        .bind(email, password)
        .first();

    if (!user) throw new Error('Invalid credentials');

    const transformedUser = transformUser(user);
    return {
        user: transformedUser,
        token: 'mock-token-' + user.id,
    };
}

async function handleRegister(env, request) {
    try {
        const data = await request.json();

        // Generate verification token
        const verificationToken = crypto.randomUUID();
        const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

        // Combine firstName and lastName into full_name
        const fullName = `${data.firstName || ''} ${data.lastName || ''}`.trim() || data.fullName || '';

        const result = await env.DB.prepare(`
            INSERT INTO users (email, password, full_name, phone, date_of_birth, gender, membership_level, points, role, status, email_verified, verification_token, verification_expiry)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'user', 'active', 0, ?, ?)
        `).bind(
            data.email,
            data.password,
            fullName,
            data.phone || null,
            data.dateOfBirth || null,
            data.gender || null,
            data.membershipLevel || 'bronze',
            data.points || 0,
            verificationToken,
            verificationExpiry
        ).run();

        const newUser = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(result.meta.last_row_id).first();
        const transformedUser = transformUser(newUser);

        // Send verification email
        console.log('=== SENDING VERIFICATION EMAIL ===');
        console.log('To:', data.email);
        console.log('Full name:', fullName);
        console.log('Verification link:', `${env.CLIENT_URL}/verify-email?token=${verificationToken}`);

        try {
            const verificationLink = `${env.CLIENT_URL}/verify-email?token=${verificationToken}`;
            const emailTemplate = getVerificationEmailTemplate(fullName, verificationLink);

            console.log('Email template generated, subject:', emailTemplate.subject);

            const emailResult = await sendEmail(env, {
                to: data.email,
                subject: emailTemplate.subject,
                html: emailTemplate.html,
                text: emailTemplate.text,
            });

            console.log('Email result:', emailResult);

            if (emailResult.success) {
                console.log('✅ Verification email sent successfully to:', data.email, 'ID:', emailResult.id);
            } else {
                console.error('❌ Failed to send verification email:', emailResult.error);
            }
        } catch (emailError) {
            console.error('❌ Error sending verification email:', emailError);
        }

        console.log('=== EMAIL SENDING COMPLETE ===');

        return {
            user: transformedUser,
            token: 'mock-token-' + transformedUser.id,
            message: 'Đăng ký thành công! Vui lòng kiểm tra email để xác nhận tài khoản.',
        };
    } catch (error) {
        console.error('Registration error:', error);
        // Check for duplicate email error
        if (error.message && error.message.includes('UNIQUE constraint failed: users.email')) {
            throw new Error('Email này đã được đăng ký. Vui lòng sử dụng email khác.');
        }
        throw new Error(`Đăng ký thất bại: ${error.message}`);
    }
}

async function verifyEmail(env, url) {
    const { searchParams } = url;
    const token = searchParams.get('token');

    if (!token) {
        return { success: false, error: 'Token không hợp lệ' };
    }

    const user = await env.DB.prepare(`
        SELECT * FROM users 
        WHERE verification_token = ? AND verification_expiry > datetime('now')
    `).bind(token).first();

    if (!user) {
        return { success: false, error: 'Token không hợp lệ hoặc đã hết hạn' };
    }

    await env.DB.prepare(`
        UPDATE users 
        SET email_verified = 1, verification_token = NULL, verification_expiry = NULL
        WHERE id = ?
    `).bind(user.id).run();

    return {
        success: true,
        message: 'Xác nhận email thành công! Bạn có thể đăng nhập ngay bây giờ.'
    };
}

// Users handlers
async function getUsers(env, url) {
    const { searchParams } = url;
    const role = searchParams.get('role');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    let query = 'SELECT * FROM users WHERE 1=1';
    const params = [];

    if (role) {
        query += ' AND role = ?';
        params.push(role);
    }

    if (status) {
        query += ' AND status = ?';
        params.push(status);
    }

    if (search) {
        query += ' AND (email LIKE ? OR full_name LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return (results || []).map(transformUser);
}

async function getUserById(env, path) {
    const id = extractId(path);
    const result = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
    if (!result) throw new Error('User not found');
    return transformUser(result);
}

async function updateUser(env, path, request) {
    const id = extractId(path);
    const data = await request.json();

    const updates = [];
    const params = [];

    if (data.fullName) {
        updates.push('full_name = ?');
        params.push(data.fullName);
    }

    if (data.email) {
        updates.push('email = ?');
        params.push(data.email);
    }

    if (data.phone) {
        updates.push('phone = ?');
        params.push(data.phone);
    }

    if (data.role) {
        updates.push('role = ?');
        params.push(data.role);
    }

    if (data.status) {
        updates.push('status = ?');
        params.push(data.status);
    }

    if (data.avatar) {
        updates.push('avatar = ?');
        params.push(data.avatar);
    }

    if (data.dateOfBirth) {
        updates.push('date_of_birth = ?');
        params.push(data.dateOfBirth);
    }

    if (updates.length === 0) {
        throw new Error('No fields to update');
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await env.DB.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

    const updated = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
    return transformUser(updated);
}

async function deleteUser(env, path) {
    const id = extractId(path);

    // Check if user has bookings
    const { results } = await env.DB.prepare('SELECT id FROM bookings WHERE user_id = ?').bind(id).all();

    if (results && results.length > 0) {
        throw new Error('Cannot delete user with existing bookings. Consider deactivating instead.');
    }

    await env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id).run();
    return { success: true, message: 'User deleted successfully' };
}

// Screens handlers
async function getScreens(env, url) {
    const { searchParams } = url;
    const status = searchParams.get('status') || 'active';

    let query = 'SELECT * FROM screens WHERE status = ?';
    const params = [status];

    query += ' ORDER BY name';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return (results || []).map(transformScreen);
}

async function getScreenById(env, path) {
    const id = extractId(path);
    const result = await env.DB.prepare('SELECT * FROM screens WHERE id = ?').bind(id).first();

    if (!result) throw new Error('Screen not found');
    return transformScreen(result);
}

async function createScreen(env, request) {
    const data = await request.json();
    const result = await env.DB.prepare(`
        INSERT INTO screens (name, screen_type, total_seats, seat_layout, status)
        VALUES (?, ?, ?, ?, ?)
    `).bind(
        data.name,
        data.screenType || 'Standard',
        data.totalSeats,
        JSON.stringify(data.seatLayout || {}),
        data.status || 'active'
    ).run();

    const created = await env.DB.prepare('SELECT * FROM screens WHERE id = ?').bind(result.meta.last_row_id).first();

    return transformScreen(created);
}

async function updateScreen(env, path, request) {
    const id = extractId(path);
    const data = await request.json();

    const updates = [];
    const params = [];

    if (data.name) {
        updates.push('name = ?');
        params.push(data.name);
    }

    if (data.screenType) {
        updates.push('screen_type = ?');
        params.push(data.screenType);
    }

    if (data.totalSeats !== undefined) {
        updates.push('total_seats = ?');
        params.push(data.totalSeats);
    }

    if (data.seatLayout) {
        updates.push('seat_layout = ?');
        params.push(JSON.stringify(data.seatLayout));
    }

    if (data.status) {
        updates.push('status = ?');
        params.push(data.status);
    }

    if (updates.length === 0) {
        throw new Error('No fields to update');
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await env.DB.prepare(`UPDATE screens SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

    const updated = await env.DB.prepare('SELECT * FROM screens WHERE id = ?').bind(id).first();

    return transformScreen(updated);
}

async function deleteScreen(env, path) {
    const id = extractId(path);

    // Check if screen is used in showtimes
    const { results } = await env.DB.prepare('SELECT id FROM showtimes WHERE screen_id = ?').bind(id).all();

    if (results && results.length > 0) {
        throw new Error('Cannot delete screen that has showtimes');
    }

    await env.DB.prepare('DELETE FROM screens WHERE id = ?').bind(id).run();
    return { success: true, message: 'Screen deleted successfully' };
}

// Showtimes handlers
async function getShowtimes(env, url) {
    const { searchParams } = url;
    const movieId = searchParams.get('movieId');
    const screenId = searchParams.get('screenId');
    const date = searchParams.get('date');
    const status = searchParams.get('status') || 'active';

    let query = `
        SELECT s.*, m.title as movie_title, m.poster_url, m.duration, m.rating, m.language,
               sc.name as screen_name, sc.screen_type, sc.total_seats
        FROM showtimes s
        JOIN movies m ON s.movie_id = m.id
        JOIN screens sc ON s.screen_id = sc.id
        WHERE s.status = ?
    `;
    const params = [status];

    if (movieId) {
        query += ' AND s.movie_id = ?';
        params.push(movieId);
    }

    if (screenId) {
        query += ' AND s.screen_id = ?';
        params.push(screenId);
    }

    if (date) {
        query += ' AND s.show_date = ?';
        params.push(date);
    }

    query += ' ORDER BY s.show_date, s.show_time';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return (results || []).map(transformShowtime);
}

async function getShowtimesByMovie(env, path, url) {
    const movieId = extractId(path);
    const { searchParams } = url;
    const date = searchParams.get('date');
    const status = searchParams.get('status') || 'active';

    let query = `
        SELECT s.*, m.title as movie_title, m.poster_url, m.duration, m.rating, m.language,
               sc.name as screen_name, sc.screen_type, sc.total_seats
        FROM showtimes s
        JOIN movies m ON s.movie_id = m.id
        JOIN screens sc ON s.screen_id = sc.id
        WHERE s.movie_id = ? AND s.status = ?
    `;
    const params = [movieId, status];

    if (date) {
        query += ' AND s.show_date = ?';
        params.push(date);
    }

    query += ' ORDER BY s.show_date, s.show_time';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return (results || []).map(transformShowtime);
}

async function getShowtimeById(env, path) {
    const id = extractId(path);
    const result = await env.DB.prepare(`
        SELECT s.*, m.title as movie_title, m.poster_url, m.duration, m.rating, m.language,
               sc.name as screen_name, sc.screen_type, sc.total_seats
        FROM showtimes s
        JOIN movies m ON s.movie_id = m.id
        JOIN screens sc ON s.screen_id = sc.id
        WHERE s.id = ?
    `).bind(id).first();

    if (!result) throw new Error('Showtime not found');

    // Clean up expired locks
    await env.DB.prepare(`
        DELETE FROM seat_locks WHERE expires_at < CURRENT_TIMESTAMP
    `).run();

    // Get locked seats
    const { results: locks } = await env.DB.prepare(`
        SELECT seat_id, user_session, expires_at 
        FROM seat_locks 
        WHERE showtime_id = ?
    `).bind(id).all();

    // Get booked seats from bookings
    const { results: bookings } = await env.DB.prepare(`
        SELECT seats FROM bookings 
        WHERE showtime_id = ? AND booking_status != 'cancelled'
    `).bind(id).all();

    const bookedSeats = [];
    if (bookings) {
        bookings.forEach(booking => {
            const seats = JSON.parse(booking.seats || '[]');
            bookedSeats.push(...seats);
        });
    }

    const showtimeData = transformShowtime(result);

    // Add seat information
    showtimeData.lockedSeats = (locks || []).map(lock => ({
        seatId: lock.seat_id,
        userSession: lock.user_session,
        expiresAt: lock.expires_at
    }));
    showtimeData.bookedSeats = bookedSeats;

    return showtimeData;
}

async function getBookedSeats(env, path) {
    // Extract showtime ID from path: /api/showtimes/15/booked-seats -> 15
    const parts = path.split('/').filter(Boolean);
    const showtimeId = parts[2]; // Index 2 because: ['api', 'showtimes', '15', 'booked-seats']

    // Clean up expired locks (if table exists)
    try {
        await env.DB.prepare(`
            DELETE FROM seat_locks WHERE expires_at < CURRENT_TIMESTAMP
        `).run();
    } catch (e) {
        // Ignore if seat_locks table doesn't exist
    }

    // Get booked seats from bookings
    const { results: bookings } = await env.DB.prepare(`
        SELECT seats FROM bookings 
        WHERE showtime_id = ? AND booking_status != 'cancelled'
    `).bind(showtimeId).all();

    console.log('Showtime ID:', showtimeId, 'Bookings found:', bookings?.length);

    const bookedSeats = [];
    if (bookings && bookings.length > 0) {
        bookings.forEach(booking => {
            try {
                const seats = JSON.parse(booking.seats || '[]');
                console.log('Parsed seats:', seats);
                bookedSeats.push(...seats);
            } catch (e) {
                console.error('Error parsing seats:', e);
            }
        });
    }

    console.log('Total booked seats:', bookedSeats);
    return bookedSeats;
}

async function getShowtimePricing(env, path) {
    // Extract showtime ID from path
    const parts = path.split('/').filter(Boolean);
    const showtimeId = parts[2];

    const showtime = await env.DB.prepare(`
        SELECT s.id, s.price, s.pricing, s.show_time, s.screen_id,
               sc.screen_type
        FROM showtimes s
        LEFT JOIN screens sc ON s.screen_id = sc.id
        WHERE s.id = ?
    `).bind(showtimeId).first();

    if (!showtime) {
        throw new Error('Showtime not found');
    }

    // Parse pricing multipliers
    let pricingMultipliers = { standard: 1.0, vip: 1.2, couple: 1.3 };
    try {
        if (showtime.pricing) {
            pricingMultipliers = JSON.parse(showtime.pricing);
        }
    } catch (e) {
        console.error('Error parsing pricing:', e);
    }

    // Calculate base price with screen and time multipliers
    let basePrice = showtime.price || 70000;

    // Screen type multiplier
    const screenMultiplier = getScreenMultiplier(showtime.screen_type);

    // Time slot multiplier
    const timeMultiplier = getTimeSlotMultiplier(showtime.show_time);

    // Apply multipliers to base price
    basePrice = Math.round(basePrice * screenMultiplier * timeMultiplier);

    // Calculate actual prices for seat types
    const prices = {
        standard: Math.round(basePrice * pricingMultipliers.standard),
        vip: Math.round(basePrice * pricingMultipliers.vip),
        couple: Math.round(basePrice * pricingMultipliers.couple),
    };

    return {
        showtimeId: showtime.id,
        basePrice: basePrice,
        screenType: showtime.screen_type,
        screenMultiplier: screenMultiplier,
        timeSlot: getTimeSlotName(showtime.show_time),
        timeMultiplier: timeMultiplier,
        seatMultipliers: pricingMultipliers,
        prices: prices,
    };
}

// Get screen type multiplier
function getScreenMultiplier(screenType) {
    const multipliers = {
        'Standard': 1.0,
        'VIP': 1.15,
        'IMAX': 1.5,
        'Deluxe': 1.3,
        '4DX': 1.8,
    };
    return multipliers[screenType] || 1.0;
}

// Get time slot multiplier
function getTimeSlotMultiplier(showTime) {
    if (!showTime) return 1.0;

    const hour = parseInt(showTime.split(':')[0]);

    // Early morning (6:00-10:00): 0.85
    if (hour >= 6 && hour < 10) return 0.85;

    // Late morning/early afternoon (10:00-14:00): 0.95
    if (hour >= 10 && hour < 14) return 0.95;

    // Afternoon (14:00-17:00): 1.0
    if (hour >= 14 && hour < 17) return 1.0;

    // Prime time (17:00-21:00): 1.2
    if (hour >= 17 && hour < 21) return 1.2;

    // Late night (21:00-24:00): 1.1
    if (hour >= 21) return 1.1;

    return 1.0;
}

// Get time slot name for display
function getTimeSlotName(showTime) {
    if (!showTime) return 'Standard';

    const hour = parseInt(showTime.split(':')[0]);

    if (hour >= 6 && hour < 10) return 'Sáng sớm';
    if (hour >= 10 && hour < 14) return 'Trưa';
    if (hour >= 14 && hour < 17) return 'Chiều';
    if (hour >= 17 && hour < 21) return 'Giờ vàng';
    if (hour >= 21) return 'Tối muộn';

    return 'Standard';
}

async function createShowtime(env, request) {
    const data = await request.json();
    const result = await env.DB.prepare(`
        INSERT INTO showtimes (movie_id, screen_id, show_date, show_time, price, available_seats, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
        data.movieId,
        data.screenId,
        data.date,
        data.time,
        data.price,
        data.availableSeats,
        data.status || 'active'
    ).run();

    return { id: result.meta.last_row_id, ...data };
}

// Bookings handlers
async function getBookings(env, url) {
    const { searchParams } = url;
    const userId = searchParams.get('userId');

    let query = `
        SELECT b.*, s.show_date, s.show_time, 
               m.title as movie_title, m.poster_url,
               sc.name as screen_name
        FROM bookings b
        JOIN showtimes s ON b.showtime_id = s.id
        JOIN movies m ON s.movie_id = m.id
        JOIN screens sc ON s.screen_id = sc.id
    `;
    const params = [];

    if (userId) {
        query += ' WHERE b.user_id = ?';
        params.push(userId);
    }

    query += ' ORDER BY b.created_at DESC';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return (results || []).map(transformBooking);
}

async function createBooking(env, request) {
    const data = await request.json();

    // Get user from token (if available)
    const authHeader = request.headers.get('Authorization');
    let userId = data.userId || null;

    console.log('=== CREATE BOOKING DEBUG ===');
    console.log('Auth Header:', authHeader);
    console.log('Data:', data);

    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        console.log('Token:', token);
        try {
            // Check if it's a mock token (format: mock-token-{userId})
            if (token.startsWith('mock-token-')) {
                userId = parseInt(token.replace('mock-token-', ''));
                console.log('Extracted userId from mock token:', userId);
            } else {
                // Try to decode as JWT
                const payload = JSON.parse(atob(token.split('.')[1]));
                userId = payload.userId || payload.id || payload.user_id;
                console.log('Extracted userId from JWT:', userId);
            }
        } catch (e) {
            console.error('Token decode error:', e);
        }
    }

    console.log('Final userId:', userId);

    // Generate booking code if not provided
    const bookingCode = data.bookingCode || 'BK' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();

    const result = await env.DB.prepare(`
        INSERT INTO bookings (user_id, showtime_id, seats, total_price, booking_status, payment_status, booking_code)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
        userId,
        data.showtimeId,
        JSON.stringify(data.seats),
        data.totalPrice,
        data.bookingStatus || 'pending',
        data.paymentStatus || 'pending',
        bookingCode
    ).run();

    return { id: result.meta.last_row_id, bookingCode, ...data };
}

async function validateBooking(env, request) {
    const { showtimeId, seats } = await request.json();

    // Get current showtime
    const showtime = await env.DB.prepare('SELECT * FROM showtimes WHERE id = ?').bind(showtimeId).first();
    if (!showtime) return { valid: false, error: 'Showtime not found' };

    // Check if seats are available
    if (seats.length > showtime.available_seats) {
        return { valid: false, error: 'Not enough seats available' };
    }

    return { valid: true };
}

async function updateBooking(env, request, path) {
    const id = path.split('/')[3];
    const data = await request.json();

    const updates = [];
    const params = [];

    if (data.bookingStatus !== undefined) {
        updates.push('booking_status = ?');
        params.push(data.bookingStatus);
    }
    if (data.paymentStatus !== undefined) {
        updates.push('payment_status = ?');
        params.push(data.paymentStatus);
    }
    if (data.isUsed !== undefined) {
        updates.push('is_used = ?');
        params.push(data.isUsed ? 1 : 0);
    }
    if (data.qrCode !== undefined) {
        updates.push('qr_code = ?');
        params.push(data.qrCode);
    }

    if (updates.length === 0) {
        return { error: 'No fields to update' };
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await env.DB.prepare(`
        UPDATE bookings 
        SET ${updates.join(', ')}
        WHERE id = ?
    `).bind(...params).run();

    // Return updated booking with full details
    const booking = await env.DB.prepare(`
        SELECT b.*, s.show_date, s.show_time, 
               m.title as movie_title, m.poster_url,
               sc.name as screen_name
        FROM bookings b
        JOIN showtimes s ON b.showtime_id = s.id
        JOIN movies m ON s.movie_id = m.id
        JOIN screens sc ON s.screen_id = sc.id
        WHERE b.id = ?
    `).bind(id).first();

    return transformBooking(booking);
}

async function cancelBooking(env, request, path) {
    const id = path.split('/')[3];

    // Get booking details to check if cancellable
    const booking = await env.DB.prepare(`
        SELECT b.*, s.show_date, s.show_time 
        FROM bookings b
        JOIN showtimes s ON b.showtime_id = s.id
        WHERE b.id = ?
    `).bind(id).first();

    if (!booking) {
        return { error: 'Booking not found' };
    }

    // Check if booking is already cancelled
    if (booking.booking_status === 'cancelled') {
        return { error: 'Booking is already cancelled' };
    }

    // Update booking and payment status
    await env.DB.prepare(`
        UPDATE bookings 
        SET booking_status = 'cancelled', 
            payment_status = 'refunded',
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).bind(id).run();

    // Update showtime available seats (add back cancelled seats)
    const seats = booking.seats ? JSON.parse(booking.seats) : [];
    await env.DB.prepare(`
        UPDATE showtimes 
        SET available_seats = available_seats + ?
        WHERE id = ?
    `).bind(seats.length, booking.showtime_id).run();

    return {
        success: true,
        message: 'Booking cancelled and refunded successfully',
        refundAmount: booking.total_price
    };
}

async function getBookingStatistics(env, url) {
    const { searchParams } = url;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let dateFilter = '';
    const params = [];

    if (startDate && endDate) {
        dateFilter = ' WHERE DATE(b.created_at) BETWEEN ? AND ?';
        params.push(startDate, endDate);
    }

    // Get total bookings by status
    const statusQuery = `
        SELECT 
            booking_status,
            COUNT(*) as count,
            SUM(total_price) as revenue
        FROM bookings b
        ${dateFilter}
        GROUP BY booking_status
    `;
    const { results: statusStats } = await env.DB.prepare(statusQuery).bind(...params).all();

    // Get payment status breakdown
    const paymentQuery = `
        SELECT 
            payment_status,
            COUNT(*) as count,
            SUM(total_price) as amount
        FROM bookings b
        ${dateFilter}
        GROUP BY payment_status
    `;
    const { results: paymentStats } = await env.DB.prepare(paymentQuery).bind(...params).all();

    // Get top movies by bookings
    const topMoviesQuery = `
        SELECT 
            m.id,
            m.title,
            m.poster_url,
            COUNT(b.id) as total_bookings,
            SUM(b.total_price) as revenue
        FROM bookings b
        JOIN showtimes s ON b.showtime_id = s.id
        JOIN movies m ON s.movie_id = m.id
        ${dateFilter}
        GROUP BY m.id, m.title, m.poster_url
        ORDER BY total_bookings DESC
        LIMIT 10
    `;
    const { results: topMovies } = await env.DB.prepare(topMoviesQuery).bind(...params).all();

    return {
        bookingsByStatus: statusStats || [],
        bookingsByPayment: paymentStats || [],
        topMovies: (topMovies || []).map(m => ({
            id: m.id,
            title: m.title,
            posterUrl: m.poster_url,
            totalBookings: m.total_bookings,
            revenue: m.revenue
        })),
        dateRange: { startDate, endDate }
    };
}

// Seat Lock handlers
async function lockSeats(env, request) {
    const { showtimeId, seatIds, userSession } = await request.json();

    if (!showtimeId || !seatIds || !Array.isArray(seatIds) || seatIds.length === 0) {
        return { error: 'Invalid request: showtimeId and seatIds required' };
    }

    // Clean up expired locks first
    await env.DB.prepare(`
        DELETE FROM seat_locks WHERE expires_at < CURRENT_TIMESTAMP
    `).run();

    // Check if any requested seats are already locked
    const placeholders = seatIds.map(() => '?').join(',');
    const { results: existingLocks } = await env.DB.prepare(`
        SELECT seat_id FROM seat_locks 
        WHERE showtime_id = ? AND seat_id IN (${placeholders})
    `).bind(showtimeId, ...seatIds).all();

    if (existingLocks && existingLocks.length > 0) {
        const lockedSeats = existingLocks.map(lock => lock.seat_id);
        return {
            error: 'Some seats are already locked',
            lockedSeats,
            success: false
        };
    }

    // Lock duration: 10 minutes
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    // Insert locks for all seats
    const lockPromises = seatIds.map(seatId =>
        env.DB.prepare(`
            INSERT INTO seat_locks (showtime_id, seat_id, user_session, expires_at)
            VALUES (?, ?, ?, ?)
        `).bind(showtimeId, seatId, userSession, expiresAt).run()
    );

    await Promise.all(lockPromises);

    return {
        success: true,
        lockedSeats: seatIds,
        expiresAt,
        expiresIn: 600 // seconds
    };
}

async function unlockSeats(env, request) {
    const { showtimeId, seatIds, userSession } = await request.json();

    if (!showtimeId || !userSession) {
        return { error: 'Invalid request: showtimeId and userSession required' };
    }

    // If seatIds provided, unlock specific seats
    if (seatIds && Array.isArray(seatIds) && seatIds.length > 0) {
        const placeholders = seatIds.map(() => '?').join(',');
        await env.DB.prepare(`
            DELETE FROM seat_locks 
            WHERE showtime_id = ? AND user_session = ? AND seat_id IN (${placeholders})
        `).bind(showtimeId, userSession, ...seatIds).run();

        return { success: true, unlockedSeats: seatIds };
    }

    // Otherwise unlock all seats for this user session
    await env.DB.prepare(`
        DELETE FROM seat_locks 
        WHERE showtime_id = ? AND user_session = ?
    `).bind(showtimeId, userSession).run();

    return { success: true, message: 'All locks released' };
}

async function getSeatStatus(env, url) {
    const { searchParams } = url;
    const showtimeId = searchParams.get('showtimeId');

    if (!showtimeId) {
        return { error: 'showtimeId required' };
    }

    // Clean up expired locks
    await env.DB.prepare(`
        DELETE FROM seat_locks WHERE expires_at < CURRENT_TIMESTAMP
    `).run();

    // Get locked seats
    const { results: locks } = await env.DB.prepare(`
        SELECT seat_id, user_session, expires_at 
        FROM seat_locks 
        WHERE showtime_id = ?
    `).bind(showtimeId).all();

    // Get booked seats from bookings
    const { results: bookings } = await env.DB.prepare(`
        SELECT seats FROM bookings 
        WHERE showtime_id = ? AND booking_status != 'cancelled'
    `).bind(showtimeId).all();

    const bookedSeats = [];
    if (bookings) {
        bookings.forEach(booking => {
            const seats = JSON.parse(booking.seats || '[]');
            bookedSeats.push(...seats);
        });
    }

    return {
        showtimeId: parseInt(showtimeId),
        lockedSeats: (locks || []).map(lock => ({
            seatId: lock.seat_id,
            userSession: lock.user_session,
            expiresAt: lock.expires_at
        })),
        bookedSeats,
        timestamp: new Date().toISOString()
    };
}

async function cleanupExpiredLocks(env) {
    // Background job to cleanup expired locks
    const result = await env.DB.prepare(`
        DELETE FROM seat_locks WHERE expires_at < CURRENT_TIMESTAMP
    `).run();

    return {
        success: true,
        deletedCount: result.meta.changes,
        timestamp: new Date().toISOString()
    };
}

// News handlers
async function getNews(env, url) {
    const { searchParams } = url;
    const status = searchParams.get('status') || 'published';
    const limit = searchParams.get('_limit') || 10;

    let query = 'SELECT * FROM news WHERE status = ?';
    query += ' ORDER BY publish_date DESC LIMIT ?';

    const { results } = await env.DB.prepare(query).bind(status, parseInt(limit)).all();
    return (results || []).map(transformNews);
}

async function getNewsById(env, path) {
    const id = extractId(path);
    const result = await env.DB.prepare('SELECT * FROM news WHERE id = ?').bind(id).first();
    return result ? transformNews(result) : null;
}

async function createNews(env, request) {
    const data = await request.json();
    const result = await env.DB.prepare(`
        INSERT INTO news (title, slug, summary, content, author, category, image_url, publish_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
        data.title,
        data.slug,
        data.summary,
        data.content,
        data.author,
        data.category,
        data.image,
        data.publishDate,
        data.status || 'published'
    ).run();

    return { id: result.meta.last_row_id, ...data };
}

async function updateNews(env, path, request) {
    const id = extractId(path);
    const data = await request.json();

    const updates = [];
    const params = [];

    if (data.title) {
        updates.push('title = ?');
        params.push(data.title);
    }

    if (data.slug) {
        updates.push('slug = ?');
        params.push(data.slug);
    }

    if (data.summary) {
        updates.push('summary = ?');
        params.push(data.summary);
    }

    if (data.content) {
        updates.push('content = ?');
        params.push(data.content);
    }

    if (data.author) {
        updates.push('author = ?');
        params.push(data.author);
    }

    if (data.category) {
        updates.push('category = ?');
        params.push(data.category);
    }

    if (data.image) {
        updates.push('image_url = ?');
        params.push(data.image);
    }

    if (data.publishDate) {
        updates.push('publish_date = ?');
        params.push(data.publishDate);
    }

    if (data.status) {
        updates.push('status = ?');
        params.push(data.status);
    }

    if (updates.length === 0) {
        throw new Error('No fields to update');
    }

    params.push(id);
    await env.DB.prepare(`UPDATE news SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

    const updated = await env.DB.prepare('SELECT * FROM news WHERE id = ?').bind(id).first();
    return transformNews(updated);
}

async function deleteNews(env, path) {
    const id = extractId(path);
    await env.DB.prepare('DELETE FROM news WHERE id = ?').bind(id).run();
    return { success: true, message: 'News deleted successfully' };
}

// Promotions handlers
async function getPromotions(env, url) {
    const { searchParams } = url;
    const status = searchParams.get('status') || 'active';

    let query = 'SELECT * FROM promotions WHERE status = ?';
    query += ' ORDER BY valid_from DESC';

    const { results } = await env.DB.prepare(query).bind(status).all();
    return (results || []).map(transformPromotion);
}

async function getPromotionById(env, path) {
    const id = extractId(path);
    const result = await env.DB.prepare('SELECT * FROM promotions WHERE id = ?').bind(id).first();
    return result ? transformPromotion(result) : null;
}

async function createPromotion(env, request) {
    const data = await request.json();
    const result = await env.DB.prepare(`
        INSERT INTO promotions (title, description, discount, discount_type, valid_from, valid_to, image_url, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
        data.title,
        data.description,
        data.discount,
        data.discountType,
        data.validFrom,
        data.validTo,
        data.image,
        data.status || 'active'
    ).run();

    return { id: result.meta.last_row_id, ...data };
}

async function updatePromotion(env, path, request) {
    const id = extractId(path);
    const data = await request.json();

    const updates = [];
    const params = [];

    if (data.title) {
        updates.push('title = ?');
        params.push(data.title);
    }

    if (data.description) {
        updates.push('description = ?');
        params.push(data.description);
    }

    if (data.discount !== undefined) {
        updates.push('discount = ?');
        params.push(data.discount);
    }

    if (data.discountType) {
        updates.push('discount_type = ?');
        params.push(data.discountType);
    }

    if (data.validFrom) {
        updates.push('valid_from = ?');
        params.push(data.validFrom);
    }

    if (data.validTo) {
        updates.push('valid_to = ?');
        params.push(data.validTo);
    }

    if (data.image) {
        updates.push('image_url = ?');
        params.push(data.image);
    }

    if (data.status) {
        updates.push('status = ?');
        params.push(data.status);
    }

    if (updates.length === 0) {
        throw new Error('No fields to update');
    }

    params.push(id);
    await env.DB.prepare(`UPDATE promotions SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

    const updated = await env.DB.prepare('SELECT * FROM promotions WHERE id = ?').bind(id).first();
    return transformPromotion(updated);
}

async function deletePromotion(env, path) {
    const id = extractId(path);
    await env.DB.prepare('DELETE FROM promotions WHERE id = ?').bind(id).run();
    return { success: true, message: 'Promotion deleted successfully' };
}

// Genres handlers
async function getGenres(env, url) {
    const { results } = await env.DB.prepare('SELECT * FROM genres ORDER BY name').all();
    return (results || []).map(transformGenre);
}

async function getGenreById(env, path) {
    const id = extractId(path);
    const result = await env.DB.prepare('SELECT * FROM genres WHERE id = ?').bind(id).first();
    if (!result) throw new Error('Genre not found');
    return transformGenre(result);
}

async function createGenre(env, request) {
    const data = await request.json();

    // Generate slug from name
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const result = await env.DB.prepare(`
        INSERT INTO genres (name, slug, description)
        VALUES (?, ?, ?)
    `).bind(data.name, slug, data.description || '').run();

    return transformGenre({ id: result.meta.last_row_id, name: data.name, slug, description: data.description });
}

async function updateGenre(env, path, request) {
    const id = extractId(path);
    const data = await request.json();

    const updates = [];
    const params = [];

    if (data.name) {
        updates.push('name = ?');
        params.push(data.name);
        // Update slug if name changes
        updates.push('slug = ?');
        params.push(data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    }

    if (data.description !== undefined) {
        updates.push('description = ?');
        params.push(data.description);
    }

    if (updates.length === 0) {
        throw new Error('No fields to update');
    }

    params.push(id);
    await env.DB.prepare(`UPDATE genres SET ${updates.join(', ')} WHERE id = ?`).bind(...params).run();

    const updated = await env.DB.prepare('SELECT * FROM genres WHERE id = ?').bind(id).first();
    return transformGenre(updated);
}

async function deleteGenre(env, path) {
    const id = extractId(path);

    // Check if genre is used by any movies
    const { results } = await env.DB.prepare(`
        SELECT id FROM movies WHERE genre_ids LIKE '%' || ? || '%'
    `).bind(id).all();

    if (results && results.length > 0) {
        throw new Error('Cannot delete genre that is assigned to movies');
    }

    await env.DB.prepare('DELETE FROM genres WHERE id = ?').bind(id).run();
    return { success: true, message: 'Genre deleted successfully' };
}

// QR Code & Ticket handlers
async function generateQRCode(env, path) {
    const id = path.split('/')[3];

    // Get booking with full details
    const booking = await env.DB.prepare(`
        SELECT b.*, s.show_date, s.show_time, 
               m.title as movie_title, m.poster_url,
               sc.name as screen_name
        FROM bookings b
        JOIN showtimes s ON b.showtime_id = s.id
        JOIN movies m ON s.movie_id = m.id
        JOIN screens sc ON s.screen_id = sc.id
        WHERE b.id = ?
    `).bind(id).first();

    if (!booking) {
        return { error: 'Booking not found' };
    }

    // Generate QR data (JSON format)
    const qrData = {
        bookingCode: booking.booking_code,
        bookingId: booking.id,
        movieTitle: booking.movie_title,
        screen: booking.screen_name,
        showDate: booking.show_date,
        showTime: booking.show_time,
        seats: JSON.parse(booking.seats || '[]'),
        verifyUrl: `${env.CLIENT_URL}/verify/${booking.booking_code}`,
    };

    // Use QR Code API service (e.g., api.qrserver.com)
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify(qrData))}`;

    // Update booking with QR code URL
    await env.DB.prepare(`
        UPDATE bookings SET qr_code = ? WHERE id = ?
    `).bind(qrCodeUrl, id).run();

    return {
        success: true,
        qrCodeUrl,
        qrData,
        bookingCode: booking.booking_code,
    };
}

async function getBookingTicket(env, path) {
    const id = path.split('/')[3];

    // Get booking with full details
    const booking = await env.DB.prepare(`
        SELECT b.*, s.show_date, s.show_time, s.price,
               m.title as movie_title, m.poster_url, m.duration, m.rating,
               sc.name as screen_name, sc.screen_type,
               u.full_name as user_name, u.email as user_email
        FROM bookings b
        JOIN showtimes s ON b.showtime_id = s.id
        JOIN movies m ON s.movie_id = m.id
        JOIN screens sc ON s.screen_id = sc.id
        LEFT JOIN users u ON b.user_id = u.id
        WHERE b.id = ?
    `).bind(id).first();

    if (!booking) {
        return { error: 'Booking not found' };
    }

    // Generate QR code if not exists
    if (!booking.qr_code) {
        const qrData = {
            bookingCode: booking.booking_code,
            bookingId: booking.id,
            movieTitle: booking.movie_title,
            screen: booking.screen_name,
            showDate: booking.show_date,
            showTime: booking.show_time,
            seats: JSON.parse(booking.seats || '[]'),
        };

        const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(JSON.stringify(qrData))}`;

        await env.DB.prepare(`
            UPDATE bookings SET qr_code = ? WHERE id = ?
        `).bind(qrCodeUrl, id).run();

        booking.qr_code = qrCodeUrl;
    }

    // Return ticket data
    return {
        bookingId: booking.id,
        bookingCode: booking.booking_code,
        bookingStatus: booking.booking_status,
        paymentStatus: booking.payment_status,
        qrCode: booking.qr_code,

        // Movie info
        movieTitle: booking.movie_title,
        moviePoster: booking.poster_url,
        movieDuration: booking.duration,
        movieRating: booking.rating,

        // Showtime info
        showDate: booking.show_date,
        showTime: booking.show_time,
        price: booking.price,

        // Screen info
        screenName: booking.screen_name,
        screenType: booking.screen_type,

        // Seats & pricing
        seats: JSON.parse(booking.seats || '[]'),
        totalPrice: booking.total_price,

        // User info
        userName: booking.user_name,
        userEmail: booking.user_email,

        // Timestamps
        bookingDate: booking.created_at,
    };
}

async function verifyTicket(env, path) {
    const bookingCode = path.split('/')[4]; // /api/tickets/verify/:code

    const booking = await env.DB.prepare(`
        SELECT b.*, s.show_date, s.show_time,
               m.title as movie_title,
               sc.name as screen_name
        FROM bookings b
        JOIN showtimes s ON b.showtime_id = s.id
        JOIN movies m ON s.movie_id = m.id
        JOIN screens sc ON s.screen_id = sc.id
        WHERE b.booking_code = ?
    `).bind(bookingCode).first();

    if (!booking) {
        return {
            valid: false,
            error: 'Invalid booking code'
        };
    }

    // Check if booking is valid (confirmed and not used)
    const isValid = booking.booking_status === 'confirmed' &&
        booking.payment_status === 'completed' &&
        !booking.is_used;

    return {
        valid: isValid,
        bookingCode: booking.booking_code,
        movieTitle: booking.movie_title,
        screen: booking.screen_name,
        showDate: booking.show_date,
        showTime: booking.show_time,
        seats: JSON.parse(booking.seats || '[]'),
        isUsed: booking.is_used,
        bookingStatus: booking.booking_status,
        paymentStatus: booking.payment_status,
    };
}

async function markTicketAsUsed(env, request, path) {
    const bookingCode = path.split('/')[4]; // /api/tickets/use/:code

    const result = await env.DB.prepare(`
        UPDATE bookings 
        SET is_used = 1, updated_at = CURRENT_TIMESTAMP
        WHERE booking_code = ? AND booking_status = 'confirmed'
    `).bind(bookingCode).run();

    if (result.meta.changes === 0) {
        return {
            success: false,
            error: 'Booking not found or already used'
        };
    }

    return {
        success: true,
        message: 'Ticket marked as used successfully',
        bookingCode,
    };
}

// VNPay Payment handlers (sử dụng vnpay library adapter)
async function createVNPayPayment(env, request) {
    try {
        const data = await request.json();
        const { bookingId, amount, orderInfo, ipAddr } = data;

        console.log('VNPay Create Payment Request:', { bookingId, amount, orderInfo, ipAddr });

        if (!bookingId || !amount) {
            return { error: 'Missing required fields: bookingId, amount' };
        }

        if (amount <= 0) {
            return { error: 'Amount must be greater than 0' };
        }

        // Initialize VNPay với config (giống book-project)
        const vnpay = new VNPay({
            tmnCode: env.VNPAY_TMN_CODE,
            secureSecret: env.VNPAY_HASH_SECRET,
            vnpayHost: 'https://sandbox.vnpayment.vn',
            testMode: true,
            hashAlgorithm: 'SHA512',
        });

        // Create dates
        const now = getDateInGMT7(new Date());
        const tomorrow = getDateInGMT7(new Date(Date.now() + 24 * 60 * 60 * 1000));
        const createDate = vnpayDateFormat(now);
        const expireDate = vnpayDateFormat(tomorrow);

        const txnRef = `${bookingId}_${Date.now()}`;

        // Build payment URL using vnpay library method
        const paymentUrl = await vnpay.buildPaymentUrl({
            vnp_Amount: Number(amount), // Library will multiply by 100
            vnp_IpAddr: ipAddr || '127.0.0.1',
            vnp_TxnRef: txnRef,
            vnp_OrderInfo: orderInfo || `Thanh toan don hang ${bookingId}`,
            vnp_ReturnUrl: `${env.CLIENT_URL}/payment/vnpay-callback`,
            vnp_CreateDate: createDate,
            vnp_ExpireDate: expireDate,
        });

        // Save payment record
        await env.DB.prepare(`
            INSERT INTO payments (booking_id, amount, payment_method, transaction_id, payment_status)
            VALUES (?, ?, ?, ?, ?)
        `).bind(bookingId, amount, 'vnpay', txnRef, 'pending').run();

        console.log('VNPay Payment URL created:', paymentUrl);
        console.log('Transaction Ref:', txnRef);

        return {
            success: true,
            paymentUrl,
            transactionRef: txnRef,
        };
    } catch (error) {
        console.error('VNPay Payment Creation Error:', error);
        return {
            error: 'Failed to create VNPay payment URL',
            details: error.message
        };
    }
}

async function handleVNPayCallback(env, url) {
    const { searchParams } = url;

    // Extract VNPay parameters
    const vnpParams = {};
    for (const [key, value] of searchParams.entries()) {
        vnpParams[key] = value;
    }

    console.log('VNPay Callback - Response Code:', vnpParams.vnp_ResponseCode);
    console.log('VNPay Callback - Transaction Ref:', vnpParams.vnp_TxnRef);

    // Initialize VNPay để verify
    const vnpay = new VNPay({
        tmnCode: env.VNPAY_TMN_CODE,
        secureSecret: env.VNPAY_HASH_SECRET,
        vnpayHost: 'https://sandbox.vnpayment.vn',
        testMode: true,
        hashAlgorithm: 'SHA512',
    });

    // Verify return URL using vnpay library method
    const verifyResult = await vnpay.verifyReturnUrl(vnpParams);

    console.log('Verification Result:', verifyResult);

    if (!verifyResult.isVerified) {
        return { error: 'Invalid signature', success: false };
    }

    const isSuccess = verifyResult.isSuccess;
    const vnp_TxnRef = vnpParams.vnp_TxnRef;
    const vnp_Amount = vnpParams.vnp_Amount;
    const vnp_ResponseCode = vnpParams.vnp_ResponseCode;
    const vnp_TransactionNo = vnpParams.vnp_TransactionNo;

    // Update payment status
    const paymentStatus = isSuccess ? 'completed' : 'failed';
    const amount = vnp_Amount ? parseInt(vnp_Amount) / 100 : 0;

    await env.DB.prepare(`
        UPDATE payments 
        SET payment_status = ?,
            transaction_id = ?,
            payment_date = CURRENT_TIMESTAMP
        WHERE transaction_id = ?
    `).bind(paymentStatus, vnp_TransactionNo || vnp_TxnRef, vnp_TxnRef).run();

    // Update booking status if payment successful
    if (isSuccess) {
        const payment = await env.DB.prepare(`
            SELECT booking_id FROM payments WHERE transaction_id = ?
        `).bind(vnp_TxnRef).first();

        if (payment) {
            await env.DB.prepare(`
                UPDATE bookings 
                SET booking_status = 'confirmed',
                    payment_status = 'completed',
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `).bind(payment.booking_id).run();

            // Send payment confirmation email
            try {
                const bookingDetails = await env.DB.prepare(`
                    SELECT b.*, s.show_date, s.show_time,
                           m.title as movie_title,
                           sc.name as screen_name,
                           u.email as user_email, u.full_name as user_name
                    FROM bookings b
                    JOIN showtimes s ON b.showtime_id = s.id
                    JOIN movies m ON s.movie_id = m.id
                    JOIN screens sc ON s.screen_id = sc.id
                    LEFT JOIN users u ON b.user_id = u.id
                    WHERE b.id = ?
                `).bind(payment.booking_id).first();

                if (bookingDetails && bookingDetails.user_email) {
                    const booking = {
                        movieTitle: bookingDetails.movie_title,
                        showDate: bookingDetails.show_date,
                        showTime: bookingDetails.show_time,
                        screenName: bookingDetails.screen_name,
                        seats: JSON.parse(bookingDetails.seats || '[]'),
                        totalPrice: bookingDetails.total_price,
                        bookingCode: bookingDetails.booking_code,
                    };

                    const paymentInfo = {
                        transactionNo: vnp_TransactionNo,
                    };

                    const emailTemplate = getPaymentConfirmationEmailTemplate(booking, paymentInfo);

                    sendEmail(env, {
                        to: bookingDetails.user_email,
                        subject: emailTemplate.subject,
                        html: emailTemplate.html,
                        text: emailTemplate.text,
                    }).catch(err => console.error('Failed to send payment confirmation email:', err));
                }
            } catch (emailError) {
                console.error('Error sending payment confirmation email:', emailError);
            }
        }
    }

    return {
        success: isSuccess,
        isValidSignature: verifyResult.isVerified,
        orderId: vnp_TxnRef,
        amount,
        responseCode: vnp_ResponseCode,
        transactionNo: vnp_TransactionNo,
        message: verifyResult.message,
    };
}

// getVNPayMessage đã có trong VNPay class, không cần duplicate

// Ratings handlers
async function getRatings(env, url) {
    const { searchParams } = url;
    const movieId = searchParams.get('movieId');

    let query = `
        SELECT r.*, m.title as movie_title
        FROM ratings r
        JOIN movies m ON r.movie_id = m.id
    `;
    const params = [];

    if (movieId) {
        query += ' WHERE r.movie_id = ?';
        params.push(movieId);
    }

    query += ' ORDER BY r.created_at DESC';

    const { results } = await env.DB.prepare(query).bind(...params).all();
    return (results || []).map(transformRating);
}

async function getMovieRatings(env, path) {
    const movieId = path.split('/')[3]; // Extract movie ID from /api/movies/:id/ratings
    const { results } = await env.DB.prepare(`
        SELECT * FROM ratings WHERE movie_id = ? ORDER BY created_at DESC
    `).bind(movieId).all();
    return results || [];
}

async function createRating(env, request) {
    const data = await request.json();
    const result = await env.DB.prepare(`
        INSERT INTO ratings (movie_id, user_id, user_name, rating, comment)
        VALUES (?, ?, ?, ?, ?)
    `).bind(
        data.movieId,
        data.userId,
        data.userName,
        data.rating,
        data.comment || ''
    ).run();

    return { id: result.meta.last_row_id, ...data };
}
