import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Reflector } from '@nestjs/core';
import { User, UserDocument } from '../schemas/user.schema';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  if (!cookieHeader) return {};
  return cookieHeader.split(';').reduce<Record<string, string>>((acc, part) => {
    const [rawKey, ...rest] = part.trim().split('=');
    if (!rawKey || rest.length === 0) return acc;
    acc[rawKey] = decodeURIComponent(rest.join('=').trim());
    return acc;
  }, {});
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    console.log(request.headers)
    console.log(request.headers?.cookies)
    const cookies = request.headers?.cookies     
    // request.cookies && Object.keys(request.cookies).length > 0
       // ? request.cookies
       // : parseCookieHeader(request.headers?.cookie);

    const token = cookies;

    if (!token) {
      throw new UnauthorizedException('Unauthorized User');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_ACCESS_SECRET!,
      });

      const user = await this.userModel.findById(payload.sub);
      if (!user) {
        throw new UnauthorizedException('User does not exists');
      }

      if (payload.version !== user.tokenVersion) {
        throw new UnauthorizedException('Unauthorized user. Please log in.');
      }

      request.user = {
        userId: payload.sub,
        version: payload.version,
        email: user.email,
        username: user.username,
      };

      return true;
    } catch (error: any) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException(
        error.message === 'jwt expired'
          ? 'Access token expired'
          : 'Invalid access token',
      );
    }
  }
}
