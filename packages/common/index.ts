export type IncomingMessages={
    type:'signup',
    data:HubIncomingSignupMessage
}|{
    type:'validator',
    data:ValidatorIncomingMessage
}

export type OutgoingMessages={
    type:'signup',
    data:HubOutgoingSignupMessage
}|{
    type:'validator',
    data:ValidatorOutgoingMessage
}

export  interface HubIncomingSignupMessage{
    ip:string;
    signature:string;

   publicKey:string;
   callbackId:string;


}

export interface HubOutgoingSignupMessage{
    validatorId:string;
    callbackId:string;
}

export interface ValidatorIncomingMessage{
   callbackId:string;
   websiteId:string;
   validatorId:string;
    signature:string;
    status:'Good'|'Bad';
    latency:number;
}

export interface ValidatorOutgoingMessage{
   url:string;
   websiteId:string;
    callbackId:string;

}