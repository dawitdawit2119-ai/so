import { EDocumentCollaboratorRole } from "@/so/modules/only-office/only-office.type";
import { buildCollaboratorShareNotifications } from "./dms-notification.util";

describe("dms-notification.util", () => {
	it("builds descriptive document share notification", () => {
		const [payload] = buildCollaboratorShareNotifications(
			[{ recipientId: "user-2", role: EDocumentCollaboratorRole.EDITOR }],
			{ documentId: "doc-1" },
			{
				isFolder: false,
				itemName: { en: "Budget Q1", am: "በጀት Q1" },
				sharer: { name: { en: "Alice Smith", am: "አሊስ ስሚዝ" } },
			},
		);

		expect(payload.subject.en).toContain("Alice Smith");
		expect(payload.content.en).toContain("Budget Q1");
		expect(payload.content.en).toContain("Editor");
	});

	it("builds department share notification with unit name", () => {
		const [payload] = buildCollaboratorShareNotifications(
			[{ recipientId: "user-2", role: EDocumentCollaboratorRole.VIEWER }],
			{ folderId: "folder-1" },
			{
				isFolder: true,
				itemName: { en: "HR Files", am: "የሰው ሀብት ፋይሎች" },
				sharer: { username: "bob" },
				unitName: { en: "Finance Unit", am: "የፋይናንስ ክፍል" },
			},
		);

		expect(payload.content.en).toContain("Finance Unit");
		expect(payload.content.en).toContain("Viewer");
		expect(payload.itemType).toBe("folder");
	});
});
