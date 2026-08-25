package com.seradesk.identity.adapter.web;

import com.seradesk.core.context.RequestContext;
import com.seradesk.core.context.RequestContextHolder;
import com.seradesk.core.error.InvalidRequestException;
import com.seradesk.core.error.NotFoundException;
import com.seradesk.identity.ActorView;
import com.seradesk.identity.OrgDirectoryApi;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Who am I acting as right now — resolves the actor header to its position. */
@RestController
@RequestMapping("/api/v2/identity/me")
public class MeController {

    private final OrgDirectoryApi directory;

    public MeController(OrgDirectoryApi directory) {
        this.directory = directory;
    }

    public record MeResponse(String actorId, String employeeId, String positionId,
                             String departmentId, boolean delegated) {
    }

    @GetMapping("/actor")
    public MeResponse actor() {
        RequestContext context = RequestContextHolder.required();
        String actorId = context.employeePositionId();
        if (actorId == null) {
            throw new InvalidRequestException("current_position_header_required",
                    "The " + RequestContext.HEADER_POSITION_ID + " header is required");
        }
        ActorView actor = directory.findActor(actorId)
                .orElseThrow(() -> NotFoundException.of("actor", actorId));
        return new MeResponse(actor.actorId(), actor.employeeId(), actor.positionId(),
                actor.departmentId(), actor.delegated());
    }
}
