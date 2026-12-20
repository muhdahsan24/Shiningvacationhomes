export const siteUrl=new URL(process.env.NEXT_PUBLIC_SITE_URL||'https://shiningvacationhomes.com');
export const routes=['/'];
export function pageMetadata(path,title,description){
 const full=path==='/'?title:`${title} | Shining Vacation Homes`;
 const image='/media/1BR.jpg';
 return {title:path==='/'?{absolute:title}:title,description,alternates:{canonical:path},openGraph:{title:full,description,url:new URL(path,siteUrl).href,siteName:'Shining Vacation Homes',locale:'en_AE',type:'website',images:[{url:image,width:2000,height:1121,alt:'Illustrative accommodation photograph; actual options are shared after enquiry'}]},twitter:{card:'summary_large_image',title:full,description,images:[image]}};
}

export const organizationId=new URL('/#organization',siteUrl).href;
export const websiteId=new URL('/#website',siteUrl).href;
export const organizationSchema={
 '@context':'https://schema.org','@type':'Organization','@id':organizationId,
 name:'Shining Vacation Homes',url:siteUrl.href,
 logo:{'@type':'ImageObject',url:new URL('/media/shining_logo_ink.svg',siteUrl).href,width:558,height:119},
 telephone:'+971555770688',email:'info@shiningvacationhomes.com',
 areaServed:{'@type':'City',name:'Dubai'},
 contactPoint:{'@type':'ContactPoint',contactType:'Accommodation enquiries',telephone:'+971555770688',email:'info@shiningvacationhomes.com'}
};
