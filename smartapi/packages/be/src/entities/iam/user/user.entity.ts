import type { LocaleValidationDto } from "../../../utils/dtos/locale-validation.dto";

import {
	Column,
	Entity,
	JoinColumn,
	ManyToOne,
	OneToMany,
	PrimaryGeneratedColumn,
} from "typeorm";
import { UserRole } from "./user-role.entity";
import { OneToOne } from "typeorm/decorator/relations/OneToOne";
import { Employee } from "../organization-structure/employee.entity";
import { UserCredential } from "./user-credential.entity";
import { UserVerification } from "./user-verification.entity";
import { Audit } from "../../../modules/typeorm/audit.entity";
import {
	EUserStatus,
	EUserType,
	EUserVerifiedBy,
} from "../../../utils/enums/user.enum";
import { EEmployeePositionStatus } from "../../../utils/enums/statuses/employee-position-status.enum";
import { TCurrentTokenUser } from "../../../modules/auth/types/current-user.type";
import { RecordCollaborator } from "../../record/record/record-collaborator.entity";
import { Record as R } from "../../record/record/record.entity";
import { Notification } from "../../shared/notification.entity";
import { Booking } from "../../booking/booking.entity";
import { UserDocument } from "./user-document.entity";
import { BookingGroup } from "../../booking/booking-group.entity";
import { Session } from "./session.entity";
import { AccountConfiguration } from "./account-config.entity";
import { RecordViewer } from "../../record/record/record-viewer.entity";
import { Chat } from "../../chronicle/chat/chat.entity";
import { UserSizeLimit } from "../../dms/storage-limit/user-size-limit.entity";
import { DocumentCollaborator } from "../../dms/document/document-collaborator.entity";
import { DocumentReadHistory } from "../../dms/document/document-read-history.entity";
import { Document } from "../../dms/document/document.entity";
import { Folder } from "../../dms/document/folder.entity";
import { FavoriteDocument } from "../../dms/document/favorite.entity";
import { PositionType } from "../organization-structure/position-type.entity";
import { Position } from "../organization-structure/position.entity";

const schema = "iam";
@Entity({
	schema,
	name: "users",
	synchronize: process.env.DATABASE_SCHEMA === schema,
})
export class User extends Audit {
	@PrimaryGeneratedColumn("uuid")
	id?: string;

	@Column({ type: "jsonb", nullable: false })
	name: LocaleValidationDto;

	@Column({ name: "username", unique: true })
	username: string;

	@Column({ name: "phone_number", nullable: true, unique: true })
	phoneNumber?: string;

	@Column({ unique: true, nullable: true })
	email?: string;

	@Column({ type: "jsonb", nullable: true })
	metadata?: Record<string, unknown>;

	@Column({ unique: true, nullable: true })
	licenseNo?: string;

	// @Column({ name: "tin_number", unique: true, nullable: true })
	tinNumber?: string;

	@Column({ type: "varchar", name: "user_type", default: EUserType.EMPLOYEE })
	userType: EUserType;

	@Column({ name: "sharepoint_id", unique: true, nullable: true })
	sharepointId?: string;

	@Column({ name: "status", type: "varchar", default: EUserStatus.PENDING })
	status: EUserStatus;

	@Column({ type: "boolean", name: "is_active", default: true })
	isActive: boolean;

	@Column({ type: "boolean", name: "has_set_password", default: false })
	hasSetPassword?: boolean;

	@Column({ type: "varchar", name: "approved_by_id", nullable: true })
	approvedById?: string;

	@Column({ type: "timestamptz", name: "approved_at", nullable: true })
	approvedAt?: Date;

	@Column({ name: "locale_approved_at", type: "jsonb", nullable: true })
	localeApprovedAt?: LocaleValidationDto;

	@Column({ type: "boolean", name: "is_phone_number_verified", default: false })
	isPhoneNumberVerified?: boolean;

	@Column({
		type: "varchar",
		name: "verified_by",
		default: EUserVerifiedBy.PHONE_NUMBER,
	})
	verifiedBy?: EUserVerifiedBy;

	@ManyToOne(
		() => User,
		(user) => user.userRoles,
	)
	@JoinColumn({ name: "approved_by_id" })
	approvedBy?: User;

	@OneToMany(
		() => UserRole,
		(userRole) => userRole.user,
		{ cascade: true },
	)
	userRoles?: UserRole[];

	@OneToOne(
		() => AccountConfiguration,
		(userRole) => userRole.user,
		{ cascade: true },
	)
	accountConfiguration?: AccountConfiguration;

	@OneToMany(
		() => Session,
		(userRole) => userRole.user,
		{ cascade: true },
	)
	sessions?: Session[];

	@OneToMany(
		() => Booking,
		(e) => e.customer,
	)
	bookings?: Booking[];

	@OneToMany(
		() => BookingGroup,
		(e) => e.customer,
	)
	bookingGroups?: BookingGroup[];

	@OneToMany(
		() => Employee,
		(e) => e.user,
	)
	employee?: Employee[];

	@OneToMany(
		() => UserCredential,
		(user) => user.user,
		{ cascade: true },
	)
	userCredentials?: UserCredential[];

	@OneToMany(
		() => RecordViewer,
		(user) => user.user,
	)
	recordViewers?: RecordViewer[];

	@OneToMany(
		() => UserVerification,
		(user) => user.user,
		{ cascade: true },
	)
	userVerifications?: UserVerification[];

	@OneToMany(
		() => RecordCollaborator,
		(collab) => collab.user,
	)
	recordCollaborations?: RecordCollaborator[];

	@OneToMany(
		() => DocumentCollaborator,
		(collab) => collab.user,
	)
	documentCollaborations?: DocumentCollaborator[];

	@OneToMany(
		() => DocumentReadHistory,
		(readHistory) => readHistory.user,
	)
	documentReadHistories?: DocumentReadHistory[];

	@OneToMany(
		() => Document,
		(document) => document.user,
	)
	documents?: Document[];

	@OneToMany(
		() => Folder,
		(folder) => folder.user,
	)
	folders?: Folder[];

	@OneToMany(
		() => FavoriteDocument,
		(favoriteDocument) => favoriteDocument.user,
	)
	favoriteDocuments?: FavoriteDocument[];

	@OneToMany(
		() => R,
		(record) => record.user,
	)
	records?: R[];

	@OneToMany(
		() => Notification,
		(notification) => notification.recipient,
	)
	notifications?: Notification[];

	@OneToMany(
		() => UserDocument,
		(notification) => notification.user,
	)
	userDocuments?: UserDocument[];

	@OneToMany(
		() => Chat,
		(chat) => chat.sender,
	)
	senderChats?: Chat[];

	@OneToMany(
		() => Chat,
		(chat) => chat.recipient,
	)
	recipientChats?: Chat[];

	@OneToMany(
		() => UserSizeLimit,
		(sizeLimit) => sizeLimit.user,
	)
	userSizeLimits?: UserSizeLimit[];

	static toTokenPayload(user: User): TCurrentTokenUser {
		const permissions =
			user?.userRoles
				?.flatMap((role) =>
					role?.role?.rolePermissions?.map((rp) => rp?.permission),
				)
				?.filter(Boolean) || [];

		const roles =
			user?.userRoles?.map((userRole) => ({
				id: userRole?.role?.id,
				key: userRole?.role?.key,
			})) || [];

		return {
			id: user.id,
			email: user.email,
			name: user.name,
			userType: user.userType,
			sharepointId: user.sharepointId,
			status: user.status,
			username: user?.username,
			phoneNumber: user?.phoneNumber,
			hasSetPassword: user.hasSetPassword,
			hasFinishedRegistration: user.status === EUserStatus.ACCEPTED,
			hasFinishedDMSOnboarding: Boolean(
				user.metadata?.hasFinishedDMSOnboarding,
			),
			roles,
			permissions: permissions.map((permission) => ({
				id: permission?.id,
				key: permission?.key,
			})),
			employee: user?.employee
				?.filter((e) => e.isCurrent)
				?.map((emp) => ({
					id: emp?.id,
					organizationId: emp?.organizationId,
					unitId: emp?.unitId,
					name: emp?.name,
					positions: emp?.employeePositions
						?.filter(
							(ep) =>
								ep.isCurrent && ep.status === EEmployeePositionStatus.APPROVED,
						)
						?.slice()
						.sort((a, b) => {
							return Number(a?.isDelegate) - Number(b?.isDelegate);
						})
						.map((position) => {
							const positionTypes: PositionType[] = [];
							const linkedPositionTypes =
								position?.position?.positionPositionTypes?.map(
									(relation) => relation?.positionType,
								) || [];
							const rawPositionTypes =
								(
									position?.position as Position & {
										positionTypes?: PositionType[];
									}
								)?.positionTypes || [];

							for (const positionType of [
								...linkedPositionTypes,
								...rawPositionTypes,
							]) {
								if (
									positionType &&
									!positionTypes.some((pt) => pt.id === positionType.id)
								) {
									positionTypes.push(positionType);
								}
							}

							const positionPermissions =
								position?.position?.positionPermission?.map(
									(permission) => permission?.permission,
								) || [];
							const legacyPositionTypePermissions =
								position?.position?.positionType?.positionTypePermissions?.map(
									(ptp) => ptp?.permission,
								) || [];
							const linkedPositionTypePermissions = positionTypes.flatMap(
								(positionType) =>
									positionType?.positionTypePermissions?.map(
										(ptp) => ptp?.permission,
									) || [],
							);
							const effectivePermissions = [
								...positionPermissions,
								...legacyPositionTypePermissions,
								...linkedPositionTypePermissions,
							];

							const perms = [
								...effectivePermissions.map((permission) => ({
									id: permission?.id,
									key: permission?.key,
								})),
							];

							// Remove duplicate permissions by key using Set
							const uniquePerms = Array.from(
								new Set(perms.map((p) => p.key)),
							).map((key) => perms.find((p) => p.key === key));

							const applications = Array.from(
								new Map(
									effectivePermissions
										.map((permission) => permission?.application)
										.filter((application) => application?.id)
										.map((application) => [
											application.id,
											{
												id: application.id,
												key: application.key,
											},
										]),
								).values(),
							);

							const now = new Date();

							const delegates =
								position?.delegates?.filter(
									(d) =>
										d.isCurrent &&
										d.status === EEmployeePositionStatus.APPROVED &&
										new Date(d.startDate) < now &&
										(!d.endDate || new Date(d.endDate) > now),
								) || [];

							const hasPendingDelegation = position?.delegates?.some(
								(d) => d.status === EEmployeePositionStatus.PENDING,
							);

							return {
								id: position?.positionId,
								employeePositionId: position?.id,
								name: position?.position?.name,
								key: position?.position?.key,
								isDelegate: position?.isDelegate,
								delegationDeadline: position.endDate,
								delegationStartDate: position.startDate,
								delegatorId: position?.delegatorId,
								rank: position?.position?.rank,
								hasDelegated: delegates.length > 0,
								hasPendingDelegation,
								projectId: position?.position?.projectId,
								parentPositionId: position?.position?.parentPositionId,
								positionType: position?.position.positionType,
								applications,
								positionTypes,
								permissions: uniquePerms,
							};
						}),
				})),
		};
	}
}
