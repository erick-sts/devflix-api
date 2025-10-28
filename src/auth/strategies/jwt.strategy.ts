import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
  sub: number; // ID do usuário
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_SECRET || 'seu-secret-super-secreto-mude-isso',
    });
  }

  validate(payload: JwtPayload) {
    // O que retornar aqui ficará disponível no request.user
    return { userId: payload.sub, email: payload.email };
  }
}
