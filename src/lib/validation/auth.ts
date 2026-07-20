import { z } from "zod";
export const loginSchema=z.object({email:z.string().trim().email("البريد الإلكتروني غير صحيح"),password:z.string().min(1,"كلمة المرور مطلوبة")});
export const signUpSchema=z.object({fullName:z.string().trim().min(3,"الاسم قصير"),email:z.string().trim().email("البريد الإلكتروني غير صحيح"),password:z.string().min(8,"كلمة المرور 8 أحرف على الأقل"),confirmPassword:z.string()}).refine(v=>v.password===v.confirmPassword,{message:"كلمتا المرور غير متطابقتين",path:["confirmPassword"]});
export const resetSchema=z.object({password:z.string().min(8),confirmPassword:z.string()}).refine(v=>v.password===v.confirmPassword,{message:"كلمتا المرور غير متطابقتين"});
