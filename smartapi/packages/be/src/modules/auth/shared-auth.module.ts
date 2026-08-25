import { Module } from "@nestjs/common";
import { PassportModule } from "@nestjs/passport";
import { JwtModule } from "@nestjs/jwt";
import { JwtStrategy } from "./services/jwt.strategy";
import { JwtGuard } from "./services/jwt.guard";
import { APP_GUARD, Reflector } from "@nestjs/core";
import { OrganizationTenantInterceptor } from "./services/tenant.interceptor";
import { JwtRefreshGuard } from "./services/refresh-jwt.guard";
import { JwtRefreshTokenStrategy } from "./services/refresh-jwt.strategy";
import { HasActiveDelegationGuard } from "./services/has-active-delegation.guard";

@Module({
	imports: [
		JwtModule.registerAsync({
			useFactory: async () => ({
				secret: process.env.JWT_SECRET || "yrtugbv3gu3ou8923rwgqiowjrw980322",
				signOptions: {
					expiresIn: Number.parseInt(process.env.JWT_EXPIRES_IN ?? "3600"),
				},
			}),
		}),
		PassportModule.register({ defaultStrategy: "jwt", property: "user" }),
	],
	controllers: [],
	providers: [
		// OrganizationTenantInterceptor,
		JwtStrategy,
		JwtRefreshGuard,
		JwtRefreshTokenStrategy,
		Reflector,
		{ provide: APP_GUARD, useClass: JwtGuard },
		{
			provide: APP_GUARD,
			useClass: HasActiveDelegationGuard,
		},
	],
})
export class SharedAuthModule {}
