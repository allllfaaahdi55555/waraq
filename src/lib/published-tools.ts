import collection from '../data/tools.json';
import { toolSchema } from './tools';

export const publishedTools = collection.tools.map((tool) => toolSchema.parse({ reviewedOn: collection.reviewedOn, ...tool }));