import type { Transport } from "../transport.js";
import type {
	Child,
	ChildContact,
	ChildExtendedInfo,
	ChildImmunization,
	EditChildParams,
	SaveChildParams,
} from "../types/child.js";

export class ChildrenClient {
	constructor(private readonly transport: Transport) {}

	/** Create a new child. */
	async create(params: SaveChildParams): Promise<Child> {
		this.transport.guard("create", "untested");
		return this.transport.request<Child>("addChild", params);
	}

	/** Edit a child's details. */
	async edit(params: EditChildParams): Promise<void> {
		this.transport.guard("edit", "untested");
		await this.transport.request("editDetails", params);
	}

	/** Remove a child. */
	async remove(childId: string): Promise<void> {
		this.transport.guard("remove", "untested");
		await this.transport.request("removeChild", { childId });
	}

	/** Get a child's profile. */
	async getProfile(childId: string): Promise<Child> {
		const data = await this.transport.requestFull("showChildProfile", {
			id: childId,
		});
		return (data.child ?? data) as unknown as Child;
	}

	/** Get extended info for a child (health, contacts, etc.). */
	async getExtendedInfo(childId: string): Promise<ChildExtendedInfo> {
		this.transport.guard("getExtendedInfo", "broken");
		return this.transport.request<ChildExtendedInfo>("getChildExtendedInfo", {
			childId,
		});
	}

	/** Update extended info for a child. */
	async editExtendedInfo(info: ChildExtendedInfo): Promise<void> {
		this.transport.guard("editExtendedInfo", "untested");
		await this.transport.request("editChildExtendedInfo", info);
	}

	/** Copy a child to another class. */
	async copyToClass(
		childId: string,
		targetFramePeriodId: string,
	): Promise<void> {
		this.transport.guard("copyToClass", "untested");
		await this.transport.request("copyChildToAnotherClass", {
			childId,
			targetFramePeriodId,
		});
	}

	/** Switch a child's class. */
	async switchClass(
		childId: string,
		targetFramePeriodId: string,
	): Promise<void> {
		this.transport.guard("switchClass", "untested");
		await this.transport.request("switchClassOfChild", {
			childId,
			targetFramePeriodId,
		});
	}

	/** Send an email to a parent. */
	async sendMailToParent(childId: string, message: string): Promise<void> {
		this.transport.guard("sendMailToParent", "untested");
		await this.transport.request("sendMailNewEvent", { childId, message });
	}

	/** Add or edit a contact for a child. */
	async addEditContact(contact: ChildContact): Promise<void> {
		this.transport.guard("addEditContact", "untested");
		await this.transport.request("editChildContact", contact);
	}

	/** Delete a contact from a child. */
	async deleteContact(contactId: string): Promise<void> {
		this.transport.guard("deleteContact", "untested");
		await this.transport.request("deleteChildContact", { contactId });
	}

	/** Add or edit an immunization record. */
	async addEditImmunization(record: ChildImmunization): Promise<void> {
		this.transport.guard("addEditImmunization", "untested");
		await this.transport.request("editChildImmunization", record);
	}

	/** Delete an immunization record. */
	async deleteImmunization(immunizationId: string): Promise<void> {
		this.transport.guard("deleteImmunization", "untested");
		await this.transport.request("deleteChildImmunization", {
			immunizationId,
		});
	}
}
