import { sign, SignOptions, verify, JwtPayload } from "jsonwebtoken";
import { UnauthorizedException } from "@nestjs/common";

export const verifyToken = (token: string): JwtPayload & { id: string } => {
	try {
		const payload = verify(
			token,
			process.env.JWT_ACCESS_TOKEN_SECRET as string,
		);
		return payload as JwtPayload & { id: string };
	} catch (error: any) {
		throw new UnauthorizedException(error.message, "jwt error");
	}
};

export const generateToken = (
	payload: { id: string },
	options?: { expiresIn?: SignOptions["expiresIn"] },
): string => {
	return sign({ ...payload }, process.env.JWT_ACCESS_TOKEN_SECRET as string, {
		expiresIn:
			options?.expiresIn ??
			(process.env.JWT_ACCESS_TOKEN_EXPIRES as SignOptions["expiresIn"]),
	});
};

export const generateRefreshToken = (payload: { id: string }): string => {
	return sign({ ...payload }, process.env.JWT_REFRESH_TOKEN_SECRET as string, {
		expiresIn: process.env
			.JWT_REFRESH_TOKEN_EXPIRES as SignOptions["expiresIn"],
	});
};
