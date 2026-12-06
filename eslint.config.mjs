export default [
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "script",
      globals: {
        window: "readonly",
        document: "readonly",
        localStorage: "readonly",
        location: "readonly",
        history: "readonly",
        navigator: "readonly",
        FormData: "readonly",
        btoa: "readonly",
        atob: "readonly",
        unescape: "readonly",
        encodeURIComponent: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        scrollTo: "readonly",
        addEventListener: "readonly",
        module: "readonly"
      }
    },
    rules: {
      "no-undef": "error"
    }
  }
];
