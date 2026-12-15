import {createContext,useContext} from 'react'
export const Locale=createContext(false)
export function useText(){
 const {cn}=useContext(Locale)
 return text=>text.split('|')[Number(cn)] || text.split('|')[0]
}
export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
