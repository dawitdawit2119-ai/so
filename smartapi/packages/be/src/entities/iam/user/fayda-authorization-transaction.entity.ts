import { Column, Entity, PrimaryColumn } from "typeorm";

const schema = "iam";

/**
 * A short-lived, single-use PKCE transaction created before redirecting to Fayda.
 * The state is stored as a SHA-256 digest so a database leak cannot be used to
 * forge a callback state value.
 */
@Entity({
	schema,
	name: "fayda_authorization_transactions",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class FaydaAuthorizationTransaction {
	@PrimaryColumn({ name: "state_hash", type: "varchar", length: 64 })
	stateHash: string;

	@Column({ name: "code_verifier", type: "varchar", length: 128 })
	codeVerifier: string;

	@Column({ name: "expires_at", type: "timestamptz" })
	expiresAt: Date;
}
