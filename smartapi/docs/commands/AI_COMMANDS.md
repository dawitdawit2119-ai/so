# AI Commands

## /simple-query-filter

Use this command when adding a simple paginated list endpoint that filters a resource by a related entity field, such as filtering `Position` records by `PositionType.key`.

Usage:

```text
/simple-query-filter <listEndpointName>
```

`listEndpointName` is the route segment after `/list/`. For example, `position-type` produces `GET /list/position-type/:key`.

Instructions:

- Add the endpoint on the controller that owns the returned resource, not on the related resource controller.
- Use the route shape `GET /list/<listEndpointName>/:key` when filtering by a related entity key.
- Keep pagination behavior consistent with existing CRUD list endpoints:
  - Add `@ApiPaginationQuery()`.
  - Use `@QueryParams() query: QueryParamsDto<Entity>`.
  - Return `{ count: number; items: Entity[] }`.
- If the filter should be scoped to the authenticated user, inject `@CurrentUser()` in the controller and pass the needed scope, such as `user.employee.unitId`, through the service.
- Add a service method that only coordinates inputs and delegates to the owning repository.
- Put the actual relation filter in the owning repository, using TypeORM relation filtering where possible:
  ```ts
  where: {
  	unitId,
  	relatedEntity: { key },
  }
  ```
- Preserve `skip`, `take`, and `order` from `QueryParamsDto`.
- Place the route before generic `/:id` routes so it is not captured as an ID route.
- Run the relevant package build after implementation, for example:
  ```text
  pnpm --filter iam build
  ```

Example:

```ts
@Get("list/position-type/:key")
@ApiPaginationQuery()
async findAllByPositionTypeKey(
	@CurrentUser() user: TCurrentUser,
	@Param("key") key: string,
	@QueryParams() query: QueryParamsDto<Position>,
) {
	return await this.positionService.findAllByPositionTypeKey(user, key, query);
}
```
