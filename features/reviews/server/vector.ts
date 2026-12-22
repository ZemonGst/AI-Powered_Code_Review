import type { CodeChunk } from "@/features/reviews/types/review";
import { getPineconeIndex } from "@/features/pinecone/client";

const CONTEXT_RESULTS = 10;
const UPSERT_BATCH_SIZE = 90;

export function buildPrNamespace(repoFullName: string, prNumber: number) {
    return `${repoFullName.replace("/", "--")}--pr-${prNumber}`;
}

export async function saveChunksToPinecone(
    namespace: string,
    chunks: CodeChunk[]
) {
    const index = getPineconeIndex();
    const namespaceIndex = index.namespace(namespace);
    const validChunks = chunks.filter((chunk) => chunk.text.trim().length > 0);

    for (let start = 0; start < validChunks.length; start += UPSERT_BATCH_SIZE) {
        const batch = validChunks.slice(start, start + UPSERT_BATCH_SIZE);

        const documents = batch.map((chunk) => ({
            _id: chunk.id,
            chunk_text: chunk.text,
            filePath: chunk.filePath,
        }));

        await namespaceIndex.documents.upsert({ documents });
    }
}


export async function searchPrContext(namespace: string, query: string) {
    const index = getPineconeIndex();

    const response = await index.namespace(namespace).documents.search({
        scoreBy: [{ type: "embed", field: "chunk_text", query }],
        topK: CONTEXT_RESULTS,
        includeFields: ["chunk_text", "filePath"],
    });

    const snippets: string[] = [];

    for (const match of response.matches) {
        const text = match.chunk_text;
        if (!text) {
            continue;
        }

        snippets.push(`File: ${match.filePath}\n${text}`);
    }

    return snippets;
}
