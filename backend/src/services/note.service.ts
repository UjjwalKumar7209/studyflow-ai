import noteRepository from "../repositories/note.repository";

import topicRepository from "../repositories/topic.repository";

import { generateNotes } from "../utils/note-generator";
import { deleteCache, getCache, setCache } from "./redis.services";

async function generateTopicNotes(topicId: number) {
  const topic = await topicRepository.findTopicById(topicId);

  if (!topic) {
    throw new Error("Topic not found");
  }

  const existingNote = await noteRepository.findNoteByTopicId(topicId);

  if (existingNote) {
    return existingNote;
  }

  const startTime = Date.now();
  const content = await generateNotes(topic.name);
  const newNote = await noteRepository.createNote(topicId, content);

  try {
    await deleteCache(`topic:${topicId}:notes`);
  } catch (error) {
    console.error("Redis cache delete failed:", error);
  }

  return newNote;
}

async function getNotes(topicId: number) {
  const cacheKey = `topic:${topicId}:notes`;
  let cachedNotes = null;
  try {
    cachedNotes = await getCache(cacheKey);
  } catch (error) {
    console.error("Redis cache read failed:", error);
  }
  if (cachedNotes !== null) {
    console.log("cache hit!");
    return cachedNotes;
  }
  console.log("cache miss!");
  const notes = await noteRepository.findNoteByTopicId(topicId);
  try {
    if (notes) {
      await setCache(cacheKey, notes, 1800);
    }
  } catch (error) {
    console.error("Recis cacche set failed:", error);
  }
  return notes;
}

export default {
  generateTopicNotes,
  getNotes,
};
