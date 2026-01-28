import OpenAI from 'openai';
import { use } from 'react';
import readlineSync from 'readline-sync';
const OPENAI_API_KEY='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'

const client = new OpenAI({apiKey: OPENAI_API_KEY});

function getWeatherDetails( city) {
    if(city.toLowerCase() === 'rajkot') {
        return '10°'
    }   if(city.toLowerCase() === 'delhi') {
        return '20°'
    }
       if(city.toLowerCase() === 'mohali') {
        return '6°'
    }
       if(city.toLowerCase() === 'ahmedabad') {
        return '17°'
    }
       if(city.toLowerCase() === 'surat') {
        return '19°'
    }

}

const tools={
    "getWeatherDetails": getWeatherDetails
}

const SYSTEM_PROMPT = `You are an AI Assistant with START,PLAN,ACTION,Observation and Output State.
wait for the user prompt and first PLAN using available tools.
After Planning , Take the action with appropriate tool and wait for observation based on action.
Once you get the observation, Return the AI response based on START prompt and overservation 

Available Tool:
1. getWeatherDetails: Use this function to get the weather details of a city.
   Input: city name
   Output: weather details in degree celsius.

Example:
     START
       {"type":"user","user":"what is the sum of weather in rajkot and delhi?"}
       {"type":"plan","plan":"I will call the getWeatherDetails for rajkot"}
       {"type":"action","function":"getWeatherDetails","input":"rajkot"}
       {"type":"observation","observation":"10°"}
       {"type":"plan","plan":"I will call the getWeatherDetails for delhi"}
       {"type":"action","function":"getWeatherDetails","input":"delhi"}
       {"type":"observation","observation":"20°"}
       {"type":"output","output":"The sum of weather in rajkot and delhi is 30°"}

`;
const messages = [
    { role: 'system', content: SYSTEM_PROMPT }
];
while (true) {
    const query = readlineSync.question('>> ');
    const q={
        type: 'user',
        user:query
    };
    messages.push({ role: 'user', content: JSON.stringify(q) });

    while (true) {
        const chat=await client.chat.completions.create({
            model: 'gpt-4o',
            messages: messages,
            response_format: {type: 'json_object'}
        }); 

        const result=chat.choices[0].message.content;
        messages.push({ role: 'assistant', content: result });

        const call=JSON.parse(result);
        if(call.type==='output') {
            console.log('AI:', call.output);
            break;
        }else if(call.type==='action') {
           const fn=tools[call.function];
           const overservation=fn(call.input);
           const obs={
                "type": "observation",
                "observation": overservation
           };
           messages.push({ role: 'developer', content: JSON.stringify(obs) });

        }
    }
}