import dayjs from "dayjs";
import 'dayjs/locale/vi';
import relativeTime from 'dayjs/plugin/relativeTime';
import { DATE_FORMAT } from "@config";

dayjs.extend(relativeTime);