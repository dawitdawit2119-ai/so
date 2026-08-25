export const ERROR_MESSAGES: Record<string, string> = {
	// Auth
	unable_to_log_in:
		"We were unable to sign you in. Please check your email and password and try again.",
	unable_to_sign_up: "We were unable to create your account. Please try again.",
	unable_to_set_password:
		"We were unable to set your password. Please try again.",
	unable_to_change_password:
		"We were unable to change your password. Please try again.",
	invalid_refresh_token: "Your session is invalid. Please sign in again.",
	session_expired:
		"Your session has expired. Please sign in again to continue.",
	session_not_found: "Your session could not be found. Please sign in again.",
	no_session_ids_provided:
		"No session information was provided. Please sign in again.",
	email_already_exists:
		"This email address is already registered. Please use a different email or sign in instead.",
	phoneNumber_already_exists:
		"This phone number is already registered. Please use a different number.",
	phone_number_already_exists:
		"This phone number is already registered. Please use a different number.",
	username_already_exists:
		"This username is already registered. Please choose a different username",
	verification_code_invalid:
		"The verification code you entered is incorrect. Please try again.",
	verification_code_used:
		"This verification code has already been used. Please request a new one.",
	verification_code_expired:
		"This verification code has expired. Please request a new one.",
	you_are_not_fayda_user: "This account is not registered as a Fayda user.",
	invalid_fayda_authorization_transaction:
		"Your Fayda sign-in session is invalid or has expired. Please start again.",
	fayda_configuration_error:
		"Fayda sign-in is not configured correctly. Please contact support.",
	you_are_not_etrade_user: "This account is not registered as an eTrade user.",
	etrade_user_not_found: "No eTrade account was found matching your details.",
	user_already_exists:
		"An account already exists for this identity. Please sign in instead.",
	otp_sent:
		"A verification code has been sent to your registered phone number.",
	user_for_verification_not_found:
		"We could not find an account to verify. Please check your details.",
	user_credentials_not_found:
		"Your login credentials could not be found. Please try again.",
	new_password_same_as_old:
		"Your new password cannot be the same as your current password.",
	new_passwords_do_not_match:
		"The passwords you entered do not match. Please try again.",
	password_too_short:
		"Your password is too short. Please choose a longer password.",
	password_too_long:
		"Your password is too long. Please choose a shorter password.",
	invalid_api_key: "The provided API key is invalid.",
	api_key_not_provided: "An API key is required to perform this action.",
	// JWT / session technical errors — all mapped to user-friendly messages
	JsonWebTokenError: "Your session token is invalid. Please sign in again.",
	"jwt error": "Your session token is invalid. Please sign in again.",
	"jwt must be provided": "A valid session is required. Please sign in.",
	"invalid session": "Your session is invalid. Please sign in again.",
	"session expired":
		"Your session has expired. Please sign in again to continue.",
	// jsonwebtoken library error messages
	"invalid token": "Your session token is invalid. Please sign in again.",
	"invalid signature": "Your session token is invalid. Please sign in again.",
	"jwt expired": "Your session has expired. Please sign in again.",
	"jwt malformed": "Your session token is invalid. Please sign in again.",
	"jwt not active":
		"Your session token is not yet active. Please try again later.",
	"invalid algorithm": "Your session token is invalid. Please sign in again.",
	"Invalid or expired token":
		"Your session is invalid or has expired. Please sign in again.",

	// User
	user_not_found:
		"We couldn't find this user. Please check the details and try again.",
	user_type_not_allowed:
		"This type of user is not permitted to perform this action.",
	user_not_pending: "This user's account is not in a pending state.",
	user_not_finished_registration:
		"This user has not completed their registration yet.",
	user_has_not_completed_registration:
		"This user has not completed their registration yet.",
	user_not_in_submitted_status:
		"This user's application has not been submitted for review.",
	user_already_assigned_to_position:
		"This user is already assigned to the selected position.",
	employee_already_assigned_to_position:
		"This employee is already assigned to the selected position.",
	employee_position_change_request_not_found:
		"The employee position change request could not be found.",
	employee_position_change_request_not_pending:
		"This employee position change request is not pending review.",
	employee_has_pending_position_change_request:
		"This employee already has a pending position change request.",
	employee_position_change_requests_not_found_for_bulk_approve:
		"No pending employee position change requests matched the bulk approval criteria.",
	employee_position_change_request_approval_failed:
		"Failed to approve one or more employee position change requests.",
	employee_not_assigned_to_position:
		"This employee is not currently assigned to the specified position.",
	to_position_required_for_assign:
		"A target position is required for an assignment request.",
	positions_required_for_transfer:
		"Both source and target positions are required for a transfer request.",
	from_position_required_for_remove:
		"A source position is required for a removal request.",
	unsupported_position_change_type:
		"This position change type is not supported.",
	user_already_has_role: "This user already has the assigned role.",
	user_role_not_found: "The user's role assignment could not be found.",
	user_deletion_not_allowed: "Users cannot be deleted from the system.",
	pending_employee_not_found: "No pending employee record was found.",
	this_is_not_your_user_id:
		"You are not allowed to access another user's information.",
	user_has_active_delegation:
		"You have an active delegation. You can view data but cannot perform actions until the delegation ends.",
	user_delegation_deadline_passed:
		"The deadline for this delegation has passed.",
	user_delegation_not_started_yet: "This delegation has not started yet.",
	you_are_not_authorized_to_end_this_delegation:
		"You are not authorized to end this delegation.",
	missing_requirements:
		"Some required information is missing. Please complete all required fields.",
	missing_documents:
		"Some required documents are missing. Please upload all required documents.",

	// Documents
	document_not_found: "The requested document could not be found.",
	document_not_submitted: "This document has not been submitted yet.",

	// Organization
	organization_id_required: "Please select an organization to continue.",
	organization_cannot_create_units:
		"This type of organization cannot have sub-units created under it.",
	organization_maximum_unit_limit_reached:
		"This organization has reached its maximum allowed number of units.",
	organization_key_exists:
		"This organization key is already in use. Please choose a different one.",
	organization_not_found: "The organization you're looking for does not exist.",
	organization_not_active: "This organization is not currently active.",
	organization_tenant_id_not_found:
		"The organization could not be identified. Please contact your administrator.",
	organization_tenant_not_found:
		"The organization could not be found. Please contact your administrator.",
	organization_configuration_not_contact_super_admin:
		"Your organization is not properly configured. Please contact your system administrator.",
	cannot_deactivate_superadmin_organization:
		"The main system organization cannot be deactivated.",
	total_number_of_users_exceed_org_limit:
		"Your organization has reached its maximum number of allowed users.",
	parent_organization_sub_organization_limit_reached:
		"The parent organization has reached its maximum number of sub-organizations.",
	branch_organization_type_not_found:
		"The specified branch organization type was not found.",
	"superadmin organization can not be created":
		"The system organization cannot be created through this interface.",
	"superadmin organization can not be updated":
		"The system organization cannot be updated through this interface.",

	// Unit
	unit_not_found: "The specified unit could not be found.",

	// Position
	position_not_found: "The specified position could not be found.",
	position_type_not_found: "The specified position type could not be found.",
	position_type_not_allowed_to_update: "This position type cannot be updated.",
	position_type_not_allowed_to_delete: "This position type cannot be deleted.",
	from_position_type_not_found: "The source position type could not be found.",
	to_position_type_not_found: "The target position type could not be found.",
	new_parent_position_not_found:
		"The new parent position you selected could not be found.",
	parent_position_not_found: "The parent position could not be found.",
	parent_position_must_be_in_same_unit:
		"The parent position must belong to the same unit.",
	parent_position_must_be_different_from_current_position:
		"The parent position must be different from the current position.",
	same_parent: "This position already has the selected parent assigned.",
	employee_position_not_found:
		"The employee's position assignment could not be found.",
	pending_employee_position_not_found:
		"No pending position assignment was found for this employee.",
	either_employeeId_or_userId_required:
		"Please provide either an employee ID or a user ID.",
	initiator_position_not_found:
		"The record creator's position could not be found.",
	forward_position_not_found:
		"The position you are trying to forward to could not be found.",
	user_not_in_current_position:
		"You are not currently assigned to the required position.",
	user_not_in_current_position_to_take_action:
		"You are not assigned to the position needed to perform this action.",
	no_parent_position_for_current_position:
		"Your current position does not have a supervisor position assigned.",
	user_not_allowed_to_confirm_financial_record:
		"You are not assigned to the position required to confirm this financial record.",
	no_parent_position_for_initiator:
		"The record creator's position does not have a supervisor assigned.",
	no_grandparent_position_to_skip_to:
		"There is no higher-level position available to skip to.",

	// Delegation (IAM)
	delegation_not_found: "The delegation record could not be found.",
	delegation_not_active: "This delegation is no longer active.",
	delegation_already_ended: "This delegation has already ended.",
	delegation_position_is_inactive:
		"The position linked to this delegation is inactive.",
	delegation_record_can_only_be_updated_before_dispatch:
		"Delegation records can only be updated before they are dispatched.",
	approved_delegation_exists:
		"An approved delegation already exists for this period.",
	delegator_has_active_delegation_for_period:
		"This person already has an active delegation for the selected period.",
	delegator_not_found: "The delegating person could not be found.",
	delegator_already_delegate:
		"This person has already delegated their position to someone else.",
	delegator_position_is_inactive:
		"This person's position is currently inactive.",
	can_not_delegate_to_other_employee:
		"You can only delegate to employees within your organization.",
	can_not_delegate_to_self: "You cannot delegate your position to yourself.",
	can_not_delegate_to_same_position:
		"You cannot delegate to someone who holds the same position.",
	start_date_is_in_the_past: "The start date cannot be set in the past.",
	end_date_is_in_the_past: "The end date cannot be set in the past.",
	start_date_cannot_be_after_end_date:
		"The start date must be earlier than the end date.",

	// Permissions
	permission_creation_not_allowed:
		"New permissions cannot be created through this interface.",
	can_not_filter_with_pending:
		"Filtering by pending status is not supported here.",

	// File handling
	file_not_uploaded: "The file could not be uploaded. Please try again.",
	file_name_required: "A file name is required.",
	file_scanned_infected:
		"The uploaded file has been flagged as unsafe and cannot be accepted.",
	file_size_exceeded:
		"The uploaded file is too large. Please upload a smaller file.",
	file_type_validation_failed: "The uploaded file type is not allowed.",
	content_type_required: "The content type of the file is required.",
	invalid_file_info_provided: "The file information provided is invalid.",
	invalid_or_unsafe_content_type:
		"The file type is not allowed or is considered unsafe.",
	failed_to_notify_upload_failure_callback:
		"We were unable to process your file upload. Please try again.",

	// Record
	record_not_found: "The record you're looking for could not be found.",
	record_not_found_or_user_not_initiator:
		"The record could not be found, or you are not the one who created it.",
	record_for_you_to_see_is_not_found:
		"No record was found that you are allowed to view.",
	approved_or_dispatched_record_not_found:
		"No approved or dispatched record was found.",
	"record in record box not found":
		"The record could not be found in your record box.",
	record_not_marked_for_delegation:
		"This record has not been marked for delegation.",
	record_content_not_found: "The content of this record could not be found.",
	current_record_content_not_found:
		"The current version of this record's content could not be found.",
	delegation_record_template_not_found:
		"The delegation template for this record could not be found.",
	delegation_template_not_found: "The delegation template could not be found.",
	delegated_employee_position_not_found:
		"The delegated employee's position could not be found.",
	record_pdf_generation_failed:
		"We were unable to generate the PDF for this record. Please try again.",
	record_pdf_not_generated:
		"The PDF for this record has not been generated yet.",
	record_pdf_sealing_failed:
		"We were unable to seal the PDF for this record. Please try again.",
	record_final_look_not_yet_generated:
		"The final version of this record has not been prepared yet.",
	record_cannot_be_regenerated:
		"This record cannot be regenerated at this time.",
	record_prefix_not_found:
		"The reference number prefix for this record could not be found.",
	record_already_started_assignment:
		"This record has already begun the assignment process and cannot be changed.",
	only_initiator_can_delete_record:
		"Only the person who created this record can delete it.",
	only_draft_record_can_be_deleted:
		"Only records in draft status can be deleted.",
	record_is_already_secured: "This record is already marked as secured.",
	record_is_already_unsecured: "This record is already marked as unsecured.",
	record_is_already_urgent: "This record is already marked as urgent.",
	record_is_already_non_urgent: "This record is already marked as non-urgent.",
	record_must_be_in_DISPATCHED_status:
		"This action can only be performed on a dispatched record.",
	record_must_be_in_DRAFT_or_ADJUSTMENT_status:
		"This action can only be performed on a record in draft or adjustment status.",
	record_must_be_in_draft_status:
		"This action can only be performed on a record in draft status.",
	record_is_already_locked: "This record is already locked.",
	record_is_already_unlocked: "This record is already unlocked.",
	record_is_locked: "This record is locked and cannot be modified right now.",
	record_cannot_be_edited: "This record cannot be edited at this stage.",
	record_cannot_be_edited_on_workflow:
		"This record cannot be edited while it is part of an active workflow.",
	record_cannot_be_edited_by_collaborators_in_team_review:
		"Collaborators cannot edit this record while it is in team review.",
	non_initiator_cannot_change_record_type:
		"Only the person who created this record can change its type.",
	non_initiator_cannot_change_collaborators:
		"Only the person who created this record can change the collaborators.",
	non_initiator_cannot_change_initiation_type:
		"Only the person who created this record can change the initiation type.",
	non_initiator_cannot_change_letter_name:
		"Only the person who created this record can change the letter name.",
	user_is_not_the_initiator_of_the_record:
		"You are not the creator of this record.",
	non_smart_office_record_not_initiated_by_user:
		"This external record was not created by you.",
	can_not_change_processed_record:
		"A record that has already been processed cannot be changed.",
	non_smart_office_record_not_found: "The external record could not be found.",
	non_smart_record_not_found: "The external record could not be found.",
	record_type_must_be_branch:
		"This record must be of type 'branch' to perform this action.",
	non_smart_office_record_cannot_be_pdf:
		"External records cannot be converted to PDF.",
	user_not_in_current_unit:
		"You are not a member of the unit assigned to this record.",
	user_not_owner_of_record: "You are not the owner of this record.",
	record_is_not_this_unit_id:
		"This record does not belong to your current unit.",
	record_has_started_being_assigned:
		"This record has already started the assignment process.",
	record_not_dispatched: "This record has not been dispatched yet.",
	record_not_external: "This record is not an external record.",
	record_already_forwarded_by_initiator:
		"This record has already been forwarded by its creator.",
	record_assigned_for_collaboration_not_found:
		"The collaboration assignment for this record could not be found.",
	record_attachment_not_found:
		"The attachment for this record could not be found.",
	record_header_and_footer_must_be_active:
		"The record's header and footer templates must be active before proceeding.",
	record_with_active_instances_and_content_not_found:
		"No active record was found with the required content.",
	"missing_record_contents.":
		"This record is missing required content. Please complete all required fields.",
	must_be_submitted_by_the_initiator:
		"This record must be submitted by its creator.",
	"team_record_cannot_be_submitted_without_collaborators.":
		"A team record cannot be submitted without at least one collaborator.",
	invalid_record_type_for_submission: "This record type cannot be submitted.",
	item_not_found: "The requested item could not be found.",

	// Record access & editing rules
	only_collaborators_can_edit_during_team_review:
		"Only collaborators can edit this record during team review.",
	only_current_workflow_step_can_edit_submitted_record:
		"Only the person responsible for the current step can edit this submitted record.",
	only_initiator_can_edit_draft_or_adjustment_records:
		"Only the creator can edit records that are in draft or adjustment status.",
	only_initiator_can_view_record:
		"Only the creator is allowed to view this record.",
	only_initiator_or_collaborators_can_edit_rejected_records:
		"Only the creator or their collaborators can edit a rejected record.",

	// Reference numbers
	custom_reference_number_not_allowed:
		"Custom reference numbers are not allowed for this record.",
	custom_reference_number_required:
		"A custom reference number is required for this record.",
	reference_number_prefix_not_found:
		"The reference number prefix could not be found.",
	record_prefix_already_set:
		"A reference number prefix has already been assigned to this record.",
	unit_reference_number_prefix_not_set:
		"Your unit does not have a reference number prefix set up. Please contact your administrator.",
	internal_memo_reference_number_prefix_not_configured:
		"The internal memo reference number prefix has not been configured. Please contact your administrator.",
	unit_external_reference_number_prefix_not_configured:
		"Your unit's external reference number prefix has not been configured. Please contact your administrator.",
	prefix_is_required: "A reference number prefix is required.",

	// Record replies & comments
	comment_or_attachment_required:
		"Please add a comment or attach a file before submitting.",
	reply_not_created: "Your reply could not be saved. Please try again.",
	not_authorized_to_update_reply: "You are not allowed to edit this reply.",
	not_authorized_to_update_comment: "You are not allowed to edit this comment.",
	not_authorized_to_delete_comment:
		"You are not allowed to delete this comment.",

	// Record templates
	global_template_not_found: "The requested template could not be found.",
	global_template_must_have_either_subject_or_body_or_sincerely_text:
		"The template must have at least a subject, body, or closing text.",

	// Signature & stamp
	no_dms_documents_linked_for_stamp:
		"No stampable DMS documents are linked to this record.",
	document_not_allowed_for_workflow_stamp:
		"That document cannot be stamped in this workflow. Phase 2 stamps only the summary form; phase 1 client forms are left unchanged.",
	no_stamp_target_document_linked:
		"No stampable summary/primary form document was found for this workflow step.",
	employee_signature_not_found:
		"Your signature could not be found. Please set up your signature before continuing.",
	budget_filler_name_not_found:
		"Your employee name could not be found. Please update your profile before filling the budget.",
	your_default_signature_is_not_found:
		"Your default signature could not be found. Please set up your signature first.",
	initiator_signature_not_found: "The creator's signature could not be found.",
	employee_stamp_not_found: "The employee stamp could not be found.",
	document_owner_not_found:
		"Could not find the original preparer of an attached form. Ensure each form has a valid document owner in DMS, then try again.",
	document_owner_signature_not_found:
		"The original preparer of an attached form does not have a signature set up. Ask that person to upload their signature, then submit again.",
	document_owner_employee_not_found:
		"The original preparer of an attached form has no employee profile. Ask an administrator to fix their account, then try again.",

	// Workflow / Instance
	active_instance_already_exists:
		"There is already an active workflow step for this record.",
	outgoing_instance_not_found: "The outgoing workflow step could not be found.",
	action_not_allowed: "This action is not allowed at the current stage.",
	actions_not_allowed: "No actions are available for this record right now.",
	ro_return_not_allowed_for_unit:
		"Returning this record is not allowed for your unit.",
	no_history_found_for_record: "No workflow history was found for this record.",
	instance_already_on_review: "This record is already under review.",
	instance_not_found: "The workflow step for this record could not be found.",
	instance_not_active: "This workflow step is no longer active.",
	user_not_initiator: "You are not the creator of this record.",
	record_not_in_team_review: "This record is not currently in team review.",
	record_not_direct: "This record is not a direct submission.",
	only_bank_records_allowed: "Only bank records are allowed for this action.",
	record_already_dispatched: "This record has already been dispatched.",
	can_not_dispatch_unapproved_record:
		"This record must be approved before it can be dispatched.",
	invalid_forward_route: "The selected forwarding route is not valid.",
	skip_one_level_disabled_for_unit:
		"The skip-one-level feature is not enabled for your unit.",
	skip_one_level_not_allowed:
		"Skipping one level is not allowed for this action.",
	skip_one_level_requires_initiator_position:
		"Skip-one-level requires a valid initiator position to be set.",
	skip_one_level_requires_unit:
		"Skip-one-level requires a unit to be assigned.",
	receiver_not_found: "The recipient could not be found.",

	// CC
	recordCC_not_found: "The CC entry for this record could not be found.",
	"record_not_cc'ed_to_user": "This record was not copied (CC'd) to you.",
	"record_not_cc'ed_to_position":
		"This record was not copied (CC'd) to your position.",
	instance_already_rejected: "This workflow step has already been rejected.",
	instance_not_pending: "This workflow step is no longer waiting for action.",

	// Record files
	hbs_file_required: "A template file is required to proceed.",
	hbs_file_empty: "The uploaded template file is empty.",

	// Record sequence
	record_sequence_not_found:
		"The record sequence configuration could not be found.",
	record_sequence_count_conflict:
		"There is a conflict in the record numbering sequence. Please try again.",
	record_sequence_count_must_be_greater_than_current_count:
		"The new sequence count must be greater than the current count.",

	// Collaborators
	collaborator_not_found: "The collaborator you specified could not be found.",
	record_status_not_allowed_for_comments:
		"Comments cannot be added to this record at its current stage.",
	record_collaboration_not_found:
		"The collaboration entry for this record could not be found.",
	record_already_signed: "This record has already been signed.",

	// Booking
	booking_not_found: "The booking could not be found.",
	booking_already_approved: "This booking has already been approved.",
	booking_already_submitted: "This booking has already been submitted.",
	booking_end_time_passed: "The booking end time has already passed.",
	booking_start_time_after_end_time:
		"The booking start time cannot be after the end time.",
	booking_start_time_passed: "The booking start time has already passed.",
	booking_group_not_found: "The booking group could not be found.",
	booking_group_not_found_or_no_permission:
		"The booking group could not be found, or you do not have permission to access it.",
	booking_payment_details_required:
		"Payment details are required to complete this booking.",
	payment_attachment_required: "A payment attachment is required.",
	discount_not_found: "The discount could not be found.",
	discount_already_active: "This discount is already active.",
	discount_already_inactive: "This discount is already inactive.",
	resource_not_found: "The requested resource could not be found.",
	resource_price_not_found: "The price for this resource could not be found.",
	no_queue_found: "No queue was found. Please contact your administrator.",

	// Configuration errors (hide technical details)
	iam_service_url_not_configured:
		"A required service is not properly set up. Please contact your system administrator.",
	request_form_workflow_not_enabled:
		"Request-form workflow is not enabled for this unit. Enable it in unit configuration first.",
	request_form_final_step_requires_send_to_ro:
		"The final request-form step must be completed by sending the record to the Records Office.",
	request_form_send_to_ro_before_final_step:
		"Complete all request-form workflow steps before sending to the Records Office.",
	request_form_send_to_ro_not_allowed:
		"This request-form workflow does not use Records Office dispatch. Complete the final step instead.",
	request_form_dispatch_to_receivers_requires_internal_memo:
		"Dispatch-to-receivers completion is available only for internal memo records.",
	request_form_handoff_not_allowed:
		"This request-form workflow is not configured for DMS handoff to a summary producer.",
	request_form_letter_signature_required:
		"A cover letter signature is required for this workflow type.",
	attachment_only_submit_record_id_not_allowed:
		"Attachment-only workflows are submitted from DMS links only — do not pass a record id.",
	record_id_required:
		"A draft cover letter record is required for this workflow type.",
	summary_workflow_definition_not_found:
		"No active summary workflow with cover letter was found for this unit.",
	summary_document_required:
		'Produce-summary requires at least one DMS link with role "summary". Mark client forms as "attachment".',
	summary_target_request_type_required:
		"Handoff-to-summary steps must include summaryTargetRequestTypeKey (e.g. payment_summary).",
	handoff_to_summary_must_be_last_step:
		"The handoff_to_summary step must be the last step in the workflow.",
	duplicate_handoff_to_summary_step:
		"Only one handoff_to_summary step is allowed per workflow definition.",
	document_locked_for_request_form:
		"This form is locked because it was submitted for approval. You can view it but cannot edit it.",
	source_record_already_in_summary:
		"One or more selected client requests are already included in another summary.",
	source_record_not_found:
		"One or more selected client request records could not be found.",
	source_record_not_request_form:
		"One or more selected records are not request-form workflows.",
	source_record_not_ready_for_summary:
		"One or more selected client requests have not been handed off for summary yet.",
	source_record_workflow_not_finished:
		"One or more selected client request workflows are not finished yet.",
	unit_configuration_not_found:
		"No unit configuration was found for this unit. Create or save unit configuration first, then enable request-form workflow.",
	api_key_not_configured:
		"A required service key is missing. Please contact your system administrator.",
	record_service_url_not_configured:
		"A required service is not properly set up. Please contact your system administrator.",
	soft_delete_not_supported: "This item cannot be archived.",
	archive_not_supported: "Archiving is not supported for this item.",
	validation_error:
		"Some of the information you provided is invalid. Please check your input and try again.",
	bulk_upload_validation_failed:
		"The uploaded file contains validation errors. Please review the highlighted rows and try again.",
	position_duplicate_in_file:
		"This position appears more than once in the uploaded file.",
	duplicate_email_in_file:
		"The same email address appears more than once in the uploaded file.",
	duplicate_phone_number_in_file:
		"The same phone number appears more than once in the uploaded file.",
	duplicate_username_in_file:
		"The same username appears more than once in the uploaded file.",
	position_not_found_in_uploaded_positions:
		"The selected position was not found in the uploaded positions.",
	reports_to_not_found:
		"The selected parent position was not found in the uploaded positions.",
	unit_employee_limit_reached:
		"The selected unit has reached its maximum number of allowed employees.",
	duplicate_values_found:
		"Duplicate values were found. Please remove any duplicates and try again.",
	revert_pending_employee_position_api_call_failed:
		"We were unable to revert the pending position assignment. Please try again.",

	// Migration
	no_failed_migrations: "There are no failed migrations to retry.",
	both_migrations_failed:
		"Both migration attempts have failed. Please contact your administrator.",

	// Generic throw new Error() messages that reach the filter
	"User not found":
		"We couldn't find this user. Please check the details and try again.",
	"User is already inactive": "This user's account is already inactive.",
	"User is already active": "This user's account is already active.",
	"Entity not found for update":
		"The item you are trying to update could not be found.",
	"Entity not found for remove":
		"The item you are trying to delete could not be found.",
	"OCR: rejected file path outside tmpdir":
		"The file could not be processed. Please try again.",
	"Empty upload body":
		"No file was received. Please select a file and try again.",
	"News not found": "The news item you are looking for could not be found.",
	"News is already published": "This news item has already been published.",
	"Unable to detect real file type from buffer":
		"The file you uploaded could not be identified. Please try a different file.",

	// Storage / MinIO
	storage_file_path_missing:
		"A required file path is missing from storage metadata.",
	storage_file_not_found: "A required file could not be found in storage",
	"The specified key does not exist.":
		"A required file could not be found in storage. It may have been deleted or never uploaded.",
	"The specified key does not exist":
		"A required file could not be found in storage. It may have been deleted or never uploaded.",
};
