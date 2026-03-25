import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
  DeleteCommand
} from "@aws-sdk/lib-dynamodb";
import { v4 as uuid } from "uuid";


const client = new DynamoDBClient({ region: "ap-south-1" });
const db = DynamoDBDocumentClient.from(client);


const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "OPTIONS,GET,POST,DELETE"
};


export const handler = async (event) => {
  console.log("EVENT:", JSON.stringify(event));


  const method =
    event.requestContext?.http?.method || event.httpMethod;


  const path =
    event.rawPath || event.path;


  try {
    // ========================
    // ✅ HANDLE CORS PREFLIGHT
    // ========================
    if (method === "OPTIONS") {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({})
      };
    }


    // ========================
    // ✅ GET /contacts
    // ========================
    if (method === "GET" && path.includes("/contacts")) {
      const data = await db.send(
        new ScanCommand({
          TableName: "Contacts-Fullstack"
        })
      );


      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(data.Items || [])
      };
    }


    // ========================
    // ✅ POST /contacts
    // ========================
    if (method === "POST" && path.includes("/contacts")) {
      let body = {};


      try {
        body = JSON.parse(event.body || "{}");
      } catch {
        body = {};
      }


      if (!body.name || !body.phone || !body.email) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "All fields are required" })
        };
      }


      const item = {
        id: uuid(),
        name: body.name,
        phone: body.phone,
        email: body.email
      };


      await db.send(
        new PutCommand({
          TableName: "Contacts-Fullstack",
          Item: item
        })
      );


      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(item)
      };
    }


    // ========================
    // ✅ DELETE /contacts/{id}
    // ========================
    if (method === "DELETE") {
      const id =
        event.pathParameters?.id ||
        path.split("/").pop();


      if (!id) {
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ message: "ID missing" })
        };
      }


      await db.send(
        new DeleteCommand({
          TableName: "Contacts-Fullstack",
          Key: { id }
        })
      );


      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ message: "Deleted successfully" })
      };
    }


    // ========================
    // ❌ DEFAULT
    // ========================
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ message: "Invalid request" })
    };


  } catch (err) {
    console.error("ERROR:", err);


    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message })
    };
  }
};


