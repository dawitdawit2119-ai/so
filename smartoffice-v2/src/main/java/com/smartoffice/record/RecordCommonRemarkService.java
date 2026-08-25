package com.smartoffice.record;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecordCommonRemarkService {

    public List<String> getCommonRemarks(String tenantId) {
        return List.of(
                "For Urgent Executive Review",
                "Approved as Submitted",
                "Returned for Necessary Revisions",
                "For Archives & Documentation",
                "For Information & Guidance",
                "For Immediate Action & Follow-up"
        );
    }
}
