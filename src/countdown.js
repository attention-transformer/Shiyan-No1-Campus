// Demonstration convention, not a published examination calendar.
// The value changes at midnight in China even during a long presentation.
export function daysToExam(now=Date.now()){
 const today=new Date(now+28800000),y=today.getUTCFullYear()
 const d=Date.UTC(y,today.getUTCMonth(),today.getUTCDate())
 const date=Date.UTC(y+(d>Date.UTC(y,5,7)?1:0),5,7)
 return Math.round((date-d)/86400000)
}
