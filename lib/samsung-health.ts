import User from '@/models/user';

const SAMSUNG_BASE_URL = 'https://api.shealth.samsung.com';
const SAMSUNG_AUTH_URL = 'https://account.samsung.com/account/checkPassword.do';

export class SamsungHealthService {
  private clientId: string;
  private clientSecret: string;
  private redirectUri: string;

  constructor() {
    this.clientId = process.env.SAMSUNG_HEALTH_CLIENT_ID!;
    this.clientSecret = process.env.SAMSUNG_HEALTH_CLIENT_SECRET!;
    this.redirectUri = process.env.SAMSUNG_HEALTH_REDIRECT_URI!;
  }

  // Generate Samsung Health OAuth URL
  getAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: 'activity,heart_rate,sleep,weight,nutrition,blood_pressure',
      state: state,
    });
    
    return `${SAMSUNG_AUTH_URL}?${params.toString()}`;
  }

  // Exchange authorization code for tokens
  async getTokens(code: string) {
    const response = await fetch(`${SAMSUNG_BASE_URL}/account/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: this.redirectUri,
        code: code,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to get tokens from Samsung Health');
    }

    return response.json();
  }

  // Refresh access token
  async refreshTokens(refreshToken: string) {
    const response = await fetch(`${SAMSUNG_BASE_URL}/account/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: this.clientId,
        client_secret: this.clientSecret,
        refresh_token: refreshToken,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to refresh tokens');
    }

    return response.json();
  }

  // Get user profile from Samsung Health
  async getUserProfile(accessToken: string) {
    const response = await fetch(`${SAMSUNG_BASE_URL}/profile`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to get user profile');
    }

    return response.json();
  }

  // Get health data from Samsung Health
  async getHealthData(accessToken: string, dataType: string, startDate: string, endDate: string) {
    const response = await fetch(
      `${SAMSUNG_BASE_URL}/data/${dataType}?startDate=${startDate}&endDate=${endDate}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to get ${dataType} data`);
    }

    return response.json();
  }

  // Check if token is valid
  async isTokenValid(accessToken: string): Promise<boolean> {
    try {
      await this.getUserProfile(accessToken);
      return true;
    } catch {
      return false;
    }
  }

  // Update user's Samsung Health connection
  async updateUserConnection(userId: string, samsungData: any) {
    return await User.findByIdAndUpdate(
      userId,
      {
        samsungHealth: {
          ...samsungData,
          isConnected: true,
          lastSynced: new Date(),
        },
      },
      { new: true }
    );
  }

  // Disconnect Samsung Health
  async disconnectUser(userId: string) {
    return await User.findByIdAndUpdate(
      userId,
      {
        samsungHealth: {
          isConnected: false,
          lastSynced: null,
        },
      },
      { new: true }
    );
  }
}

export const samsungHealthService = new SamsungHealthService();