Frontend Integration Plan
1. Permission handling
Use can:createEmployee from the authenticated user permissions to control visibility of People Operation actions.
Show People Operation screens/actions only when the permission exists.
Treat backend 403 Forbidden as authoritative.
Do not check for the people_operation role name in the frontend.
2. Load manageable organizations
Call the v2 organization endpoint:
GET /organizations/my-admin-organizations
Use the project’s configured API versioning convention for v2, such as:
GET /v2/organizations/my-admin-organizations
Supported query parameters:
skip
take
order
Expected data:
{
  "items": [],
  "count": 0
}
Use items to populate the organization selector.
3. Load manageable units
After an organization is selected, call:
GET /units/my-admin-units/organization/{organizationId}
Using the v2 convention:
GET /v2/units/my-admin-units/organization/{organizationId}
Supported query parameters:
skip
take
order
Use the returned units to populate the unit selector.
4. Create People Operation users
Organization-level People Operation
POST /organizations/people-operation
Payload:
{
  "organizationId": "organization-uuid",
  "username": "person.operation",
  "phoneNumber": "+251...",
  "email": "person@example.com",
  "name": {
    "am": "ስም",
    "en": "Full Name"
  }
}
Unit-level People Operation
POST /units/people-operation
Payload:
{
  "unitId": "unit-uuid",
  "username": "person.operation",
  "phoneNumber": "+251...",
  "email": "person@example.com",
  "name": {
    "am": "ስም",
    "en": "Full Name"
  }
}
The backend creates the employee, assigns the people_operation role with the selected organization/unit scope, and sends the invitation OTP.
The frontend should treat any successful 2xx response as completion and display an invitation-sent confirmation. The role key should not be sent by the frontend.
5. Recommended UI flow
Check can:createEmployee.
Load v2 organizations.
Let the user choose an organization.
Load units for the selected organization.
Let the user choose either organization-level or unit-level People Operation.
Submit the appropriate payload.
Display success and clear the form.
Handle 400, 401, 403, and duplicate-account errors.
6. Compatibility
Existing v1 admin endpoints remain available for existing frontend flows.
New scope-loading screens should use the v2 GET endpoints.
The frontend should use the application’s existing API prefix, authentication headers, response envelope, and versioning format.
Backend seed data must be rerun before testing so the People Operation role exists.