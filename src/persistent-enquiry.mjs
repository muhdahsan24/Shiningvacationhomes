import {handleEnquiry} from './enquiry-server.js';

/** Send the enquiry by email only. Nothing is stored on the website. */
export async function handlePersistentEnquiry(request,env,dependencies={}){
 return handleEnquiry(request,env,dependencies);
}
