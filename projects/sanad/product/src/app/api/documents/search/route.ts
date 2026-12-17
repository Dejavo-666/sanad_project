import {
  createDocumentsSearchGetRoute,
  createDocumentsSearchPostRoute,
} from '@/modules/documents/http';

export const GET = createDocumentsSearchGetRoute();
export const POST = createDocumentsSearchPostRoute();
