import { NextResponse } from 'next/server';

interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version: string;
  environment: string;
}

/**
 * Health check endpoint for Azure Container Apps
 * Used by liveness and readiness probes
 */
export function GET(): NextResponse<HealthStatus> {
  const health: HealthStatus = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '0.1.0',
    environment: process.env.NEXT_PUBLIC_APP_ENV || 'development',
  };

  return NextResponse.json(health, { status: 200 });
}
