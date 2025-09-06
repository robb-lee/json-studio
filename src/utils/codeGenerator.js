export const generateCodeSnippet = (path, language) => {
  const snippets = {
    javascript: generateJavaScriptSnippet(path),
    python: generatePythonSnippet(path),
    php: generatePHPSnippet(path),
    ruby: generateRubySnippet(path),
    go: generateGoSnippet(path),
    java: generateJavaSnippet(path),
    csharp: generateCSharpSnippet(path),
    rust: generateRustSnippet(path),
    swift: generateSwiftSnippet(path),
    kotlin: generateKotlinSnippet(path),
    jq: generateJqSnippet(path),
    jsonpath: generateJSONPathSnippet(path)
  };
  
  return snippets[language] || path;
};

const generateJavaScriptSnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      result += `.${part}`;
    }
  });
  
  return result;
};

const generatePythonSnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      result += `['${part}']`;
    }
  });
  
  return result;
};

const generatePHPSnippet = (path) => {
  const parts = path.split('.');
  let result = '$data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      result += `->{'${part}'}`;
    }
  });
  
  return result;
};

const generateRubySnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      result += `['${part}']`;
    }
  });
  
  return result;
};

const generateGoSnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      const capitalizedPart = part.charAt(0).toUpperCase() + part.slice(1);
      result += `.${capitalizedPart}`;
    }
  });
  
  return result;
};

const generateJavaSnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      const index = part.replace('[', '').replace(']', '');
      result += `.get(${index})`;
    } else if (part && part !== 'root') {
      const getterName = 'get' + part.charAt(0).toUpperCase() + part.slice(1);
      result += `.${getterName}()`;
    }
  });
  
  return result;
};

const generateCSharpSnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      const capitalizedPart = part.charAt(0).toUpperCase() + part.slice(1);
      result += `.${capitalizedPart}`;
    }
  });
  
  return result;
};

const generateRustSnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      const index = part.replace('[', '').replace(']', '');
      result += `.get(${index})?`;
    } else if (part && part !== 'root') {
      result += `.get("${part}")?`;
    }
  });
  
  return result;
};

const generateSwiftSnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      result += `.${part}`;
    }
  });
  
  return result;
};

const generateKotlinSnippet = (path) => {
  const parts = path.split('.');
  let result = 'data';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      result += `.${part}`;
    }
  });
  
  return result;
};

const generateJqSnippet = (path) => {
  const parts = path.split('.');
  let result = '.';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      result += `.${part}`;
    }
  });
  
  return result;
};

const generateJSONPathSnippet = (path) => {
  const parts = path.split('.');
  let result = '$';
  
  parts.forEach(part => {
    if (part.startsWith('[') && part.endsWith(']')) {
      result += part;
    } else if (part && part !== 'root') {
      result += `.${part}`;
    }
  });
  
  return result;
};

export const SUPPORTED_LANGUAGES = [
  { id: 'javascript', name: 'JavaScript', icon: '🟨' },
  { id: 'python', name: 'Python', icon: '🐍' },
  { id: 'php', name: 'PHP', icon: '🐘' },
  { id: 'ruby', name: 'Ruby', icon: '💎' },
  { id: 'go', name: 'Go', icon: '🐹' },
  { id: 'java', name: 'Java', icon: '☕' },
  { id: 'csharp', name: 'C#', icon: '🔷' },
  { id: 'rust', name: 'Rust', icon: '🦀' },
  { id: 'swift', name: 'Swift', icon: '🦉' },
  { id: 'kotlin', name: 'Kotlin', icon: '🅺' },
  { id: 'jq', name: 'jq', icon: '🔍' },
  { id: 'jsonpath', name: 'JSONPath', icon: '📍' }
];