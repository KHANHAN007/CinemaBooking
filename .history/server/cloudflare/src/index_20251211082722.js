/**
 * Cloudflare Worker for Cinema Booking API
 * This worker serves as a proxy to your JSON Server or handles API requests
 */

// Import db.json data
import dbData from '../../db.json';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    // Handle preflight requests
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // Remove /api prefix if exists
      const path = url.pathname.replace(/^\/api/, '');
      
      // Parse the resource from path (e.g., /movies, /theaters)
      const pathParts = path.split('/').filter(Boolean);
      const resource = pathParts[0];
      const id = pathParts[1];

      // Handle different HTTP methods
      switch (request.method) {
        case 'GET':
          return handleGet(resource, id, url, corsHeaders);
        
        case 'POST':
          return handlePost(resource, request, corsHeaders);
        
        case 'PUT':
        case 'PATCH':
          return handleUpdate(resource, id, request, corsHeaders);
        
        case 'DELETE':
          return handleDelete(resource, id, corsHeaders);
        
        default:
          return new Response('Method not allowed', { 
            status: 405,
            headers: corsHeaders 
          });
      }
    } catch (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  },
};

function handleGet(resource, id, url, corsHeaders) {
  if (!dbData[resource]) {
    return new Response(JSON.stringify({ error: 'Resource not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  let data = dbData[resource];

  // Get single item by ID
  if (id) {
    const item = data.find(item => item.id == id);
    if (!item) {
      return new Response(JSON.stringify({ error: 'Item not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    return new Response(JSON.stringify(item), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Handle query parameters (filtering)
  const searchParams = url.searchParams;
  
  // Filter by status
  if (searchParams.has('status')) {
    data = data.filter(item => item.status === searchParams.get('status'));
  }

  // Pagination
  const limit = parseInt(searchParams.get('_limit')) || data.length;
  const page = parseInt(searchParams.get('_page')) || 1;
  const start = (page - 1) * limit;
  const end = start + limit;
  
  const paginatedData = data.slice(start, end);

  return new Response(JSON.stringify(paginatedData), {
    headers: { 
      ...corsHeaders, 
      'Content-Type': 'application/json',
      'X-Total-Count': data.length.toString()
    },
  });
}

function handlePost(resource, request, corsHeaders) {
  return new Response(JSON.stringify({ 
    error: 'POST not implemented - this is a read-only API' 
  }), {
    status: 501,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function handleUpdate(resource, id, request, corsHeaders) {
  return new Response(JSON.stringify({ 
    error: 'UPDATE not implemented - this is a read-only API' 
  }), {
    status: 501,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function handleDelete(resource, id, corsHeaders) {
  return new Response(JSON.stringify({ 
    error: 'DELETE not implemented - this is a read-only API' 
  }), {
    status: 501,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}
