import {z} from 'zod';
export const enquiryNames={buy:'Looking to buy',rent:'Looking to rent',sell:'Looking to sell',let:'Looking to let',commercial:'Commercial property',investment:'Investment enquiry',valuation:'Property valuation',viewing:'Request a viewing',property:'Property enquiry',general:'General enquiry',career:'Career enquiry'} as const;
export const enquiryTypes=Object.keys(enquiryNames) as (keyof typeof enquiryNames)[];
export const telephone=z.string().trim().max(40).transform(x=>x.replace(/[ ()-]/g,'')).pipe(z.string().regex(/^\+[1-9]\d{7,14}$/));
