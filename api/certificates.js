import {createRegistryHandler} from '../server/registry.mjs';
import {blobRegistry} from '../server/blob-registry.mjs';
const production=process.env.VERCEL_ENV==='production';
const origin=production?'https://zsh-mastery-academy.vercel.app':'https://zsh-mastery-academy-git-dev-academy-foundation-m0stafaahmed.vercel.app';
const environment=production?'production':'preview';
const handle=createRegistryHandler({store:blobRegistry(production?'certs.json':'preview/certs.json'),origin,environment,adminKey:process.env.ZSH_ACADEMY_ADMIN_KEY});
export const GET=request=>handle(request);
export const POST=request=>handle(request);
