import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../modules/users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly usersService: UsersService) {
        super({
        jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
        ignoreExpiration: false,
        secretOrKey: process.env.JWT_SECRET || 'super-secret-vet-key',
        });
    }

    async validate(payload: { sub: string; email: string; role: string }) {
        let user;
        try {
        user = await this.usersService.findOne(payload.sub);
        } catch (error) {
        if (error instanceof NotFoundException) {
            throw new UnauthorizedException('User no longer exists');
        }
        throw error;
        }

    if (!user.is_active) {
        throw new UnauthorizedException('Account is deactivated');
    }

        return {
            userId: user.user_id,
            email: user.email,
            role: user.role,
        };
    }
}