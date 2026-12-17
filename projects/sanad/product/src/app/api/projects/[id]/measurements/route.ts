import {
  createMeasurementsDeleteRoute,
  createMeasurementsGetRoute,
  createMeasurementsPostRoute,
} from '@/modules/identification/http';

export const GET = createMeasurementsGetRoute();
export const POST = createMeasurementsPostRoute();
export const DELETE = createMeasurementsDeleteRoute();
