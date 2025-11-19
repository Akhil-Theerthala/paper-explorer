
export interface ArxivPaper {
    title: string;
    abstract: string;
    content: string; // Full text or significant portion
    url: string;
}

export const fetchArxivPaper = async (url: string): Promise<ArxivPaper> => {
    // Extract ID from URL
    // Supported formats:
    // https://arxiv.org/abs/2310.12345
    // https://arxiv.org/pdf/2310.12345.pdf

    const idMatch = url.match(/(\d{4}\.\d{4,5})/);
    if (!idMatch) {
        throw new Error("Invalid arXiv URL. Could not find paper ID.");
    }
    const id = idMatch[1];

    // We will use the HTML page to get title and abstract, and potentially full text if available in HTML
    // For this demo, we'll focus on Abstract + Introduction which is usually enough for a summary.
    // Fetching PDF and parsing it in browser is heavy (requires pdf.js).
    // Let's try to fetch the HTML abstract page first.

    const abstractUrl = `https://arxiv.org/abs/${id}`;
    // Use a CORS proxy
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(abstractUrl)}`;

    try {
        const response = await fetch(proxyUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch paper: ${response.statusText}`);
        }
        const html = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");

        const title = doc.querySelector("h1.title")?.textContent?.replace("Title:", "").trim() || "Unknown Title";
        const abstract = doc.querySelector("blockquote.abstract")?.textContent?.replace("Abstract:", "").trim() || "No Abstract";

        // For "content", ideally we want the full text. 
        // ArXiv HTML experimental is available at https://arxiv.org/html/ID
        // Let's try to fetch that as well, as it's much easier to parse than PDF.

        let content = abstract;

        try {
            const htmlUrl = `https://arxiv.org/html/${id}`;
            const proxyHtmlUrl = `https://corsproxy.io/?${encodeURIComponent(htmlUrl)}`;
            const htmlResponse = await fetch(proxyHtmlUrl);
            if (htmlResponse.ok) {
                const fullHtml = await htmlResponse.text();
                const fullDoc = parser.parseFromString(fullHtml, "text/html");
                // Extract main content, removing navigation etc.
                const mainContent = fullDoc.querySelector(".ltx_page_main") || fullDoc.body;
                // Simple text extraction for now
                content = mainContent.textContent || abstract;
                // Limit content length to avoid token limits if too huge, but Gemini 1.5 has large context.
                // Let's keep it reasonable, maybe first 50k chars if it's huge.
                if (content.length > 100000) {
                    content = content.substring(0, 100000) + "... [truncated]";
                }
            }
        } catch (e) {
            console.warn("Failed to fetch full HTML content, falling back to abstract", e);
        }

        return {
            title,
            abstract,
            content,
            url
        };

    } catch (error) {
        console.error("Error fetching arXiv paper:", error);
        throw error;
    }
};
