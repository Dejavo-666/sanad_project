import {
  createMaintenanceGetRoute,
  createMaintenancePutRoute,
} from '@/modules/records/http';

export const GET = createMaintenanceGetRoute();
export const PUT = createMaintenancePutRoute();
