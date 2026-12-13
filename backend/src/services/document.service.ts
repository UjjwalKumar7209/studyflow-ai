import documentRepository from "../repositories/document.repository";
import { extractTextFromPdf } from "../utils/pdf-parser";

import documentContentRepository from "../repositories/document-content.repository";
import { extractTopics } from "../utils/topic-extractor";
import topicRepository from "../repositories/topic.repository";
import { getCache, setCache } from "./redis.services";

async function uploadDocument(userId: number, file: Express.Multer.File) {
  const document = await documentRepository.createDocument(
    userId,
    file.originalname,
    file.originalname,
    file.mimetype,
    file.size,
    file.path,
  );

  return document;
}

async function getDocuments(userId: number) {
  const cacheKey = `documents:user:${userId}`;
  try {
    const cachedDocs = await getCache(cacheKey);
    if (cachedDocs !== null) {
      console.log("Cache hit.");
      return cachedDocs;
    }
  } catch (error) {
    console.error("Redis cache read failed:", error);
  }
  console.log("Cache miss");
  const docs = await documentRepository.findDocumentsByUserId(userId);
  try {
    await setCache(cacheKey, docs, 300);
  } catch (error) {
    console.error("Redis cache set failed:", error);
  }
  return docs;
}

async function getDocument(documentId: number, userId: number) {
  const cacheKey = `document:${documentId}`;
  let cachedDoc = null;
  try {
    cachedDoc = await getCache(cacheKey);
  } catch (error) {
    console.error("Redis cache get failed:", error);
  }
  if (cachedDoc !== null) {
    if (cachedDoc.userId !== userId) {
      throw new Error("Unauthorized");
    }
    console.log("Cache hit!");
    return cachedDoc;
  }
  console.log("Cache miss!");
  const document = await documentRepository.findDocumentById(documentId);

  if (!document) {
    throw new Error("Document not found");
  }

  if (document.userId !== userId) {
    throw new Error("Unauthorized");
  }
  try {
    await setCache(cacheKey, document, 600);
  } catch (error) {
    console.log("Redis cache set failed:", error);
  }

  return document;
}

async function processDocument(documentId: number, userId: number) {
  const document = await documentRepository.findDocumentById(documentId);

  if (!document) {
    throw new Error("Document not found");
  }

  if (document.userId !== userId) {
    throw new Error("Unauthorized");
  }

  await documentRepository.updateDocumentStatus(documentId, "PROCESSING");
  const extractedText = await extractTextFromPdf(document.storagePath);
  await documentContentRepository.createDocumentContent(
    document.id,
    extractedText,
  );
  const topics = await extractTopics(extractedText);

  await topicRepository.createTopics(document.id, topics);

  const updatedDocument = await documentRepository.updateDocumentStatus(
    documentId,
    "COMPLETED",
  );

  return updatedDocument;
}

async function getContent(documentId: number, userId: number) {
  const document = await getDocument(documentId, userId);

  const content = await documentContentRepository.findDocumentContent(
    document.id,
  );

  return content;
}

async function getTopics(documentId: number, userId: number) {
  await getDocument(documentId, userId);

  return topicRepository.getTopics(documentId);
}

export default {
  uploadDocument,
  getDocuments,
  getDocument,
  processDocument,
  getContent,
  getTopics,
};
