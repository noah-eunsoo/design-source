// props.json 검사: schemas/props.schema.json + 스키마로 표현할 수 없는 규칙
import { readFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';

const schema = JSON.parse(
  readFileSync(new URL('../../schemas/props.schema.json', import.meta.url), 'utf8'),
);
// strictRequired · strictTypes 는 if/then 안에서 필드를 나눠 적는 방식을 막으므로 끈다
const check = new Ajv2020({ allErrors: true, strictRequired: false, strictTypes: false }).compile(
  schema,
);

function message({ keyword, params, schema: expected }) {
  switch (keyword) {
    case 'required':
      return `필수 항목 "${params.missingProperty}" 이(가) 없습니다`;
    case 'additionalProperties':
      return `정해지지 않은 항목 "${params.additionalProperty}" 입니다 (오타인지 확인하세요)`;
    case 'enum':
      return `${params.allowedValues.join(' | ')} 중 하나여야 합니다`;
    case 'const':
      return `${JSON.stringify(params.allowedValue)} 이어야 합니다`;
    case 'type':
      return `${params.type} 이어야 합니다`;
    case 'pattern':
      return `이름 형식이 맞지 않습니다 (${params.pattern})`;
    case 'not':
      return 'event 이름은 프레임워크 중립으로 씁니다 (onClick → click)';
    case 'false schema':
      return '이 type 에서는 쓸 수 없는 항목입니다';
    case 'uniqueItems':
      return '같은 값이 두 번 있습니다';
    case 'minItems':
      return `${params.limit}개 이상이어야 합니다`;
    default:
      return `${keyword} 규칙에 맞지 않습니다 ${JSON.stringify(expected ?? params)}`;
  }
}

/** 문제 목록을 돌려준다. 빈 배열이면 통과 */
export function validateProps(name, data) {
  const problems = [];
  if (!check(data)) {
    for (const error of check.errors) {
      if (error.keyword === 'if') continue; // 실제 원인은 then · else 의 오류로 따로 나온다
      const [, , index, ...field] = error.instancePath.split('/');
      const prop = index === undefined ? null : data.props[index];
      const where = prop
        ? [name, prop.name ?? `props[${index}]`, ...field]
        : [name, ...error.instancePath.split('/').slice(1)];
      problems.push(`${where.join('.')}: ${message(error)}`);
    }
  }

  if (data?.component !== name) problems.push(`${name}.component: 폴더 이름(${name})과 다릅니다`);
  if (Array.isArray(data?.props)) {
    const seen = new Set();
    for (const p of data.props) {
      if (p?.name === undefined) continue;
      if (seen.has(p.name)) problems.push(`${name}.${p.name}: 같은 이름이 두 번 있습니다`);
      seen.add(p.name);
      if (p.type === 'enum' && Array.isArray(p.values) && typeof p.default === 'string')
        if (!p.values.includes(p.default))
          problems.push(`${name}.${p.name}.default: "${p.default}" 이(가) values 에 없습니다`);
    }
  }
  return problems;
}
