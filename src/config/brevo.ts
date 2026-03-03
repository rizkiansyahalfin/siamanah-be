import { TransactionalEmailsApi } from "@getbrevo/brevo";

const apiInstance = new TransactionalEmailsApi();

apiInstance.setApiKey(0, process.env.BREVO_API_KEY as string);

export default apiInstance;

