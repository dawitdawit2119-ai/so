package com.smartoffice.workflow;

import org.flowable.engine.RuntimeService;
import org.flowable.engine.TaskService;
import org.flowable.engine.delegate.DelegateExecution;
import org.flowable.engine.runtime.ProcessInstance;
import org.flowable.task.api.Task;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service("workflowService")
public class WorkflowService {

    private static final Logger log = LoggerFactory.getLogger(WorkflowService.class);
    private final RuntimeService runtimeService;
    private final TaskService taskService;

    public WorkflowService(RuntimeService runtimeService, TaskService taskService) {
        this.runtimeService = runtimeService;
        this.taskService = taskService;
    }

    public ProcessInstance startDocumentApproval(String documentId, String tenantId, String submitterId) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("documentId", documentId);
        variables.put("tenantId", tenantId);
        variables.put("submitterId", submitterId);

        return runtimeService.startProcessInstanceByKey("documentApprovalProcess", documentId, variables);
    }

    public List<Map<String, Object>> getPendingTasks(String candidateGroup) {
        List<Task> tasks = taskService.createTaskQuery().taskCandidateGroup(candidateGroup).list();
        return tasks.stream().map(t -> Map.<String, Object>of(
                "taskId", t.getId(),
                "taskName", t.getName(),
                "processInstanceId", t.getProcessInstanceId(),
                "createTime", t.getCreateTime().toString()
        )).toList();
    }

    public void completeTask(String taskId, boolean approved) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("approved", approved);
        taskService.complete(taskId, variables);
    }

    public void onApproved(DelegateExecution execution) {
        String docId = (String) execution.getVariable("documentId");
        String tenantId = (String) execution.getVariable("tenantId");
        log.info("[Workflow Engine] Document '{}' for tenant '{}' APPROVED!", docId, tenantId);
    }

    public void onRejected(DelegateExecution execution) {
        String docId = (String) execution.getVariable("documentId");
        String tenantId = (String) execution.getVariable("tenantId");
        log.warn("[Workflow Engine] Document '{}' for tenant '{}' REJECTED!", docId, tenantId);
    }
}
