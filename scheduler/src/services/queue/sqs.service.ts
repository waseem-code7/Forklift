import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
import {QUEUES, QUEUE_URL_MAP} from "../../config/queue/aws.sqs";

class SQSService {
    private client: SQSClient;

    constructor() {
        this.client = new SQSClient();
    }

    public async pushToQueue(queue: QUEUES, message: string | object, type: string): Promise<void> {
        let messageBody = "";
        if (typeof message === "string") {
            messageBody = message;
        }
        else if (typeof message === "object") {
            messageBody = JSON.stringify(message);
        }
        const input = {
            QueueUrl: QUEUE_URL_MAP[queue],
            MessageBody: messageBody,
            MessageAttributes: {
                "type": {
                    DataType: "String",
                    StringValue: type
                }
            }
        }
        const command = new SendMessageCommand(input);
        const response = await this.client.send(command);
        console.log("Successfully sent to sqs queue", response);
    }
}

export default SQSService;