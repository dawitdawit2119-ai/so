import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy, StrategyOptions } from "passport-jwt";

Injectable();
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor() {
		const strategyOptions: StrategyOptions = {
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			ignoreExpiration: false,
			secretOrKey:
				process.env.JWT_ACCESS_TOKEN_SECRET ?? "MAXWS4Fw5v6Dqvomjz7s",
		};

		super(strategyOptions);
	}

	async validate(payload: any) {
		return payload;
	}
}
