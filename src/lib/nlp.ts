// src/lib/nlp.ts

export interface TraumaClassification {
    type: string;
    label: string;
    confidence: number;
}

// Типы травм с ключевыми корнями (начало слов) и фразами
const TRAUMA_RULES: {
    type: string;
    label: string;
    roots: string[];         // корни для поиска в любых формах (стемминг)
    phrases: string[];       // фразы целиком (устойчивые выражения)
}[] = [
        {
            type: 'harassment',
            label: 'Унижение и оскорбления',
            roots: ['униз', 'униж', 'оскорб', 'издев', 'трав', 'булл', 'крич', 'ор', 'угрож', 'шантаж', 'домог', 'прист', 'харасс', 'доводят до слёз', 'уничтож'],
            phrases: ['смеются надо мной', 'меня доводят', 'публично унизили', 'меня унизили'],
        },
        {
            type: 'devaluation',
            label: 'Обесценивание',
            roots: ['обесцен', 'не цен', 'недооцен', 'игнорир', 'не замеча', 'не уважа', 'не счита', 'мои заслуг', 'мои достиж', 'мои иде', 'присва', 'присво', 'не благодаря'],
            phrases: ['вклад не замечают', 'труд не ценят', 'моё мнение ничего не значит', 'меня не слышат', 'мои идеи присваивают', 'присвоил мои идеи'],
        },
        {
            type: 'injustice',
            label: 'Несправедливость',
            roots: ['несправедлив', 'обман', 'подстав', 'кину', 'незаслужен', 'нечест', 'обошл', 'обдел', 'уволили без причин', 'сократ', 'отобр', 'преда', 'оклевет', 'подсид'],
            phrases: ['не по заслугам', 'уволили без причины'],
        },
        {
            type: 'gaslighting',
            label: 'Газлайтинг',
            roots: ['газлайт', 'отрица', 'перевир', 'искажа', 'выставля', 'заставля сомневат', 'меня выставил', 'сказал что я придумал', 'не было такого', 'показалось', 'сам виноват', 'ты слишком чувствительный'],
            phrases: ['тебе кажется', 'этого не было'],
        },
        {
            type: 'overwork',
            label: 'Переработка',
            roots: ['переработ', 'перерабат', 'работа без выходн', 'сверхуроч', 'не успева', 'выгора', 'устал', 'истощен', 'износ', 'паш', 'вкалыва', 'завал', 'дедлайн', 'ненормирован'],
            phrases: ['работаю по ночам', 'нет сил'],
        },
        {
            type: 'financial-unfairness',
            label: 'Финансовая несправедливость',
            roots: ['зарплат', 'деньг', 'не плат', 'задержива', 'обманули с деньг', 'серый оклад', 'не доплат', 'преми', 'финансов', 'украл деньг', 'зарплату урезал', 'штраф'],
            phrases: ['премию не дали', 'урезали зарплату'],
        },
    ];

function normalizeRoot(word: string): string {
    // удаляем окончания, оставляем корень (очень грубый стемминг, но для наших целей хватит)
    return word
        .replace(/([а-яё]+)(?:а|ам|ами|ах|е|ей|ёй|и|ов|ом|у|ю|я|ь|ы)$/, '$1')
        .toLowerCase();
}

export function classifyTrauma(text: string): TraumaClassification {
    const lowerText = text.toLowerCase();
    const words = lowerText.split(/[^а-яёa-z0-9]+/).filter(w => w.length > 1);

    // Подсчитываем совпадения корней и фраз
    const scores: Record<string, number> = {};

    for (const rule of TRAUMA_RULES) {
        let score = 0;

        // Проверяем фразы (целиком)
        for (const phrase of rule.phrases) {
            if (lowerText.includes(phrase)) {
                score += 2; // фразы весомее
            }
        }

        // Проверяем корни по каждому слову текста
        for (const word of words) {
            const stem = normalizeRoot(word);
            for (const root of rule.roots) {
                if (stem.startsWith(root) || root.includes(stem)) {
                    score += 1;
                    break; // одно слово может дать только одно совпадение на правило
                }
            }
        }

        if (score > 0) {
            scores[rule.type] = score;
        }
    }

    if (Object.keys(scores).length === 0) {
        return { type: 'other', label: 'Другое', confidence: 0.1 };
    }

    // Выбираем тип с максимальным счётом
    const topEntry = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    const maxPossible = 10; // эмпирический максимум
    const confidence = Math.min(topEntry[1] / maxPossible, 0.95);

    const labelMap: Record<string, string> = {
        harassment: 'Унижение и оскорбления',
        devaluation: 'Обесценивание',
        injustice: 'Несправедливость',
        gaslighting: 'Газлайтинг',
        overwork: 'Переработка',
        'financial-unfairness': 'Финансовая несправедливость',
    };

    return {
        type: topEntry[0],
        label: labelMap[topEntry[0]] || 'Другое',
        confidence,
    };
}