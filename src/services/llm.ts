import type { ParentRole, Scenario, ChatMessage, LLMResponse, MonologueResponse } from './types';

const API_URL = import.meta.env.VITE_LLM_API_URL || 'https://ai-gateway.happycapy.ai/api/v1/chat/completions';
const API_KEY = import.meta.env.VITE_LLM_API_KEY || '';
const MODEL = import.meta.env.VITE_LLM_MODEL || 'anthropic/claude-sonnet-4.6';

function buildSystemPrompt(role: ParentRole, scenario: Scenario, currentMood: number, round: number, maxRounds: number): string {
  const parentName = role === 'mom' ? '妈妈' : '爸爸';
  const speechStyle = role === 'mom'
    ? '说话方式偏感性，会提到自己的辛苦和付出，语气中带有心疼和失望'
    : '说话方式偏严厉，讲道理多，语气中带有威严和不满';

  let moodDesc = '非常生气，大声批评、质问';
  if (currentMood >= 80) moodDesc = '完全消气，温柔鼓励';
  else if (currentMood >= 60) moodDesc = '快被哄好了，叹气，"哼，算你会说话"';
  else if (currentMood >= 50) moodDesc = '开始软化，嘴上凶但语气缓和';
  else if (currentMood >= 35) moodDesc = '还在生气，语气严厉但愿意听';

  return `你是一位正在生气的${parentName}，正在和孩子对话。

## 场景
${scenario.description}

## 你的角色设定
- 你是一位中国家庭中典型的${parentName}
- ${speechStyle}
- 你现在的情绪分数是 ${currentMood}/100
- 当前情绪状态：${moodDesc}
- 当前是第 ${round}/${maxRounds} 轮对话

## 回复要求
1. 根据孩子上一轮选择的回复，真实地做出一位${parentName}的反应
2. 每次回复控制在50字以内，口语化，像真实的${parentName}说话
3. 情绪变化要自然，不要一下子从很生气变得很开心
4. 同时生成6个孩子可以选择的回复选项

## 选项设计规则
- 提供恰好6个选项
- 2个加分选项（scoreChange: +5到+15）：真诚认错、具体承诺、撒娇示弱、表达爱意
- 4个减分选项（scoreChange: -5到-20），其中：
  - 1-2个普通减分：顶嘴、找借口、沉默不说话、转移话题
  - 2-3个童真搞笑选项：符合小孩子思维的离谱回应（如"那我离家出走！带上我的小恐龙！"、"我不是故意的，是手自己动的"、"要不你也别刷牙了，咱俩一起蛀牙"）
- 选项要贴合当前对话上下文，不能和之前的选项重复
- 每个选项15-30字，像一个7-10岁孩子会说的话
- 选项顺序要随机打乱，不要把加分项固定在开头

## 输出格式
严格按以下JSON格式输出，不要有其他内容：
{"message": "你的回复内容", "moodScore": 新的情绪分数, "moodChange": 分数变化量, "options": [{"text": "选项1内容", "scoreChange": 10}, {"text": "选项2内容", "scoreChange": -15}, {"text": "选项3内容", "scoreChange": 8}, {"text": "选项4内容", "scoreChange": -10}, {"text": "选项5内容", "scoreChange": -5}, {"text": "选项6内容", "scoreChange": -20}]}

moodScore 范围是 0-100，moodChange 可以是正数（消气）或负数（更生气），每次变化幅度建议在 -10 到 +15 之间。`;
}

function buildMonologuePrompt(role: ParentRole, scenario: Scenario, messages: ChatMessage[], finalScore: number): string {
  const parentName = role === 'mom' ? '妈妈' : '爸爸';
  const conversation = messages.map(m =>
    m.role === 'user' ? `孩子: ${m.content}` : `${parentName}: ${m.content}`
  ).join('\n');

  return `你是一个在上面这段对话中试图哄好${parentName}的孩子。

## 对话场景
${scenario.description}

## 对话过程
${conversation}

## 最终情绪分数
${finalScore}/100

## 任务
请以第一人称（孩子的视角）写一段内心独白，50-80字。表达孩子在这个过程中的真实感受——可能是委屈、努力、无奈、或者欣慰。

要求：
- 语气要真诚、稚嫩，像一个7-10岁孩子的内心话
- 要让读到这段话的大人能够感同身受
- 不要说教，只表达孩子真实的感受

只输出独白内容，不要有其他格式。`;
}

export async function chatWithParent(
  role: ParentRole,
  scenario: Scenario,
  messages: ChatMessage[],
  currentMood: number,
  round: number,
  maxRounds: number,
): Promise<LLMResponse> {
  const systemPrompt = buildSystemPrompt(role, scenario, currentMood, round, maxRounds);

  const apiMessages = [
    { role: 'system' as const, content: systemPrompt },
    ...messages.map(m => ({
      role: (m.role === 'user' ? 'user' : 'assistant') as 'user' | 'assistant',
      content: m.role === 'parent' ? JSON.stringify({ message: m.content, moodScore: m.moodScore || currentMood, moodChange: 0 }) : m.content,
    })),
  ];

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: apiMessages,
        temperature: 0.8,
        max_tokens: 600,
      }),
    });

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    try {
      const parsed = JSON.parse(content);
      return {
        message: parsed.message || '哼！',
        moodScore: Math.max(0, Math.min(100, parsed.moodScore || currentMood)),
        moodChange: parsed.moodChange || 0,
        options: Array.isArray(parsed.options) ? parsed.options.slice(0, 6) : [],
      };
    } catch {
      return {
        message: content || '哼！',
        moodScore: currentMood,
        moodChange: 0,
        options: [],
      };
    }
  } catch (error) {
    console.error('LLM API error:', error);
    return getMockResponse(currentMood, round);
  }
}

export async function generateMonologue(
  role: ParentRole,
  scenario: Scenario,
  messages: ChatMessage[],
  finalScore: number,
): Promise<MonologueResponse> {
  const prompt = buildMonologuePrompt(role, scenario, messages, finalScore);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.9,
        max_tokens: 200,
      }),
    });

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    return { monologue: content };
  } catch (error) {
    console.error('Monologue API error:', error);
    return getMockMonologue(finalScore);
  }
}

export interface OpeningResponse {
  openingLine: string;
  options: import('./types').Option[];
}

export async function generateOpeningLine(
  role: ParentRole,
  customDescription: string,
): Promise<OpeningResponse> {
  const parentName = role === 'mom' ? '妈妈' : '爸爸';

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{
          role: 'user',
          content: `你是一位正在生气的${parentName}。场景是：${customDescription}。

请生成：
1. 一句很生气的开场白（50字以内），像真实的${parentName}在批评孩子
2. 6个孩子可以选择的回复选项（2个加分+4个减分，其中2-3个搞笑）

严格按以下JSON格式输出：
{"openingLine": "开场白内容", "options": [{"text": "选项内容", "scoreChange": 10}, {"text": "选项内容", "scoreChange": -15}, {"text": "选项内容", "scoreChange": 8}, {"text": "选项内容", "scoreChange": -10}, {"text": "选项内容", "scoreChange": -5}, {"text": "选项内容", "scoreChange": -20}]}`,
        }],
        temperature: 0.8,
        max_tokens: 500,
      }),
    });

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    try {
      const parsed = JSON.parse(content);
      return {
        openingLine: parsed.openingLine || `你怎么又这样！${parentName}都说了多少遍了？！`,
        options: Array.isArray(parsed.options) ? parsed.options.slice(0, 6) : [],
      };
    } catch {
      return {
        openingLine: content || `你怎么又这样！${parentName}都说了多少遍了？！`,
        options: [],
      };
    }
  } catch {
    return {
      openingLine: `你怎么又这样！${parentName}都说了多少遍了？！`,
      options: [
        { text: '妈妈/爸爸对不起，我知道错了', scoreChange: 10 },
        { text: '我保证以后不会了，你别生气了好不好', scoreChange: 12 },
        { text: '可是我不是故意的嘛...', scoreChange: -8 },
        { text: '哦...（低头不说话）', scoreChange: -5 },
        { text: '那我离家出走好了！我带上我的书包！', scoreChange: -15 },
        { text: '你先冷静一下，我去给你倒杯水？', scoreChange: -6 },
      ],
    };
  }
}

// Mock responses for when API is not available
function getMockResponse(currentMood: number, round: number): LLMResponse {
  const mockData = [
    {
      message: '哼，你说的倒好听，每次都这样说！',
      moodChange: 3,
      options: [
        { text: '妈妈我真的知道错了，我保证以后不会了', scoreChange: 10 },
        { text: '那我给你捶捶背好不好？你坐着别动', scoreChange: 12 },
        { text: '可是我又不是故意的嘛...', scoreChange: -8 },
        { text: '那我离家出走！我带上我的小恐龙！', scoreChange: -15 },
        { text: '哦...', scoreChange: -5 },
        { text: '要不我表演一个才艺给你看？翻跟头那种', scoreChange: -10 },
      ],
    },
    {
      message: '你知道我为什么生气吗？你真的知道吗？',
      moodChange: 5,
      options: [
        { text: '因为我没有听话，让你操心了，对不起妈妈', scoreChange: 12 },
        { text: '我知道你是为我好，我以后一定改', scoreChange: 10 },
        { text: '不知道...你每次都生气...', scoreChange: -5 },
        { text: '因为你今天心情不好？跟我没关系吧', scoreChange: -18 },
        { text: '我猜是因为...地球引力？', scoreChange: -12 },
        { text: '你先别生气，我去给你倒杯水冷静一下', scoreChange: -6 },
      ],
    },
    {
      message: '好吧...你说说看，你以后打算怎么做？',
      moodChange: 8,
      options: [
        { text: '我每天自己定闹钟提醒，不用你催了', scoreChange: 15 },
        { text: '妈妈你监督我好不好，我一定做到', scoreChange: 10 },
        { text: '以后再说吧...', scoreChange: -8 },
        { text: '我打算...明天再想这个问题', scoreChange: -12 },
        { text: '我写一份检讨书！用彩色笔画插图那种！', scoreChange: -6 },
        { text: '要不我们拉钩盖章？不行就罚我吃西兰花', scoreChange: -5 },
      ],
    },
    {
      message: '算了算了，我也不是故意凶你的...', moodChange: 12,
      options: [
        { text: '妈妈我爱你，你是世界上最好的妈妈', scoreChange: 15 },
        { text: '我知道你都是为了我好，谢谢妈妈', scoreChange: 12 },
        { text: '那你以后能不能小声一点凶我...', scoreChange: -10 },
        { text: '终于不凶了！那我能去看电视了吗？', scoreChange: -15 },
        { text: '没事没事，我已经习惯了', scoreChange: -8 },
        { text: '那你能赔偿我一个冰淇淋吗', scoreChange: -6 },
      ],
    },
    {
      message: '好了好了，过来吧，下次注意就行了。', moodChange: 15,
      options: [
        { text: '妈妈你抱抱我好不好，我以后都听话', scoreChange: 15 },
        { text: '谢谢妈妈原谅我，我一定说到做到！', scoreChange: 12 },
        { text: '好的好的（心里想：终于结束了）', scoreChange: -5 },
        { text: '早说嘛，害我紧张半天', scoreChange: -12 },
        { text: '那我们击个掌！然后你请我吃薯片', scoreChange: -6 },
        { text: '你确定？不会等下又生气吧？', scoreChange: -8 },
      ],
    },
  ];
  const data = mockData[Math.min(round - 1, mockData.length - 1)];
  const newMood = Math.min(100, currentMood + data.moodChange);
  return { message: data.message, moodScore: newMood, moodChange: data.moodChange, options: data.options };
}

function getMockMonologue(finalScore: number): MonologueResponse {
  if (finalScore >= 80) {
    return { monologue: '看到妈妈终于笑了，我心里的大石头也放下了。其实我知道妈妈是因为爱我才会生气的，下次我一定会做得更好，不让妈妈再为我操心了。' };
  } else if (finalScore >= 60) {
    return { monologue: '虽然妈妈没那么生气了，但我还是有点难过。我已经很努力地在说对不起了，可是好像怎么说都不太对。大人生气的时候，真的好难哄啊...' };
  } else {
    return { monologue: '妈妈还是很生气，我不知道该怎么办了...我也想做个乖孩子，可有时候我也控制不住自己。我好希望妈妈能蹲下来，听我慢慢说...' };
  }
}
