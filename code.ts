// Enable the native theme support in showUI
figma.showUI(__html__, { 
    width: 280, 
    height: 200, 
    themeColors: true // This injects the CSS variables into ui.html
  });
  
  figma.ui.onmessage = async (msg) => {
    if (msg.type === 'run-engine') {
      const source = figma.currentPage.selection[0] as FrameNode;
      const tokenList = []; // Array to store tokens for AI analysis
  
      // 1. Recursive Traversal to find all variables
      const findVariables = (node: any) => {
        const fills = node.getBoundVariableData ? node.getBoundVariableData('fills') : null;
        if (fills) {
          const id = fills.id || (fills[0] && fills[0].id);
          if (id) tokenList.push(id);
        }
        if ("children" in node) node.children.forEach(findVariables);
      };
      findVariables(source);
  
      // 2. Resolve Variable Names to send to AI
      const resolvedTokens = await Promise.all(
        [...new Set(tokenList)].map(async id => {
          const v = await figma.variables.getVariableByIdAsync(id);
          return v ? v.name : null;
        })
      );
  
      // 3. Send data to UI to trigger Vercel Fetch
      figma.ui.postMessage({ 
        type: 'data-ready', 
        data: resolvedTokens.filter(t => t !== null) 
      });
    }
  };