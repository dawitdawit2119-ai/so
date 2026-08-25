import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, StrategyOptions } from "passport-jwt";

Injectable();
export class JwtRefreshTokenStrategy extends PassportStrategy(
	Strategy,
	"jwt-refresh",
) {
	constructor() {
		const strategyOptions: StrategyOptions = {
			jwtFromRequest: (req) => req.body.refreshToken,
			ignoreExpiration: false,
			secretOrKey: process.env.JWT_REFRESH_TOKEN_SECRET,
		};

		super(strategyOptions);
	}

	async validate(payload: any) {
		return payload;
	}
}
