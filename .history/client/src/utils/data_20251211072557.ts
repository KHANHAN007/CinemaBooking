import dayjs from "dayjs";
import 'dayjs/locale/vi';
import relativeTime from 'dayjs/plugin/relativeTime';
import { DATE_FORMAT } from "@config";

dayjs.extend(relativeTime);
dayjs.locale('vi');

type DateType = string | Date | dayjs.Dayjs;

export const formatDate = (date: DateType, format: string = DATE_FORMAT.DISPLAY): string => {
    if (!date) return '';
    return dayjs(date).format(format);
}

