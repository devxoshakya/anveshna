"use client";

import { ChatMessages } from "@/components/chat/ChatMessages";
import { ChatPlaceholder } from "@/components/chat/ChatPlaceholder";
import { PromptInputBox } from "@/components/ui/ai-prompt-box";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import { useChatController } from "@/hooks/useChatController";

const ChatPage = () => {
  const { messages, currentMode, isLoading, sendMessage } =
    useChatController();
  const chatContainerRef = useAutoScroll<HTMLDivElement>(
    [messages, isLoading],
    {
      behavior: "smooth",
      delay: 100,
    },
  );

  return (
    <div className="flex flex-col mt-10 w-full h-[92vh] mx-0">
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto px-4 md:px-8 pt-4 pb-0 no-scrollbar"
      >
        <div className="max-w-4xl mx-auto h-full">
          {messages.length === 0 ? (
            <ChatPlaceholder />
          ) : (
            <ChatMessages
              messages={messages}
              isLoading={isLoading}
              currentMode={currentMode}
            />
          )}
        </div>
      </div>

      <div className="px-3 md:p-8 pb-16 md:pb-4 pt-4 backdrop-blur-md bg-background/50">
        <div className="max-w-4xl mx-auto w-full px-0 md:px-4 space-y-2">
          <PromptInputBox onSend={sendMessage} isLoading={isLoading} />
          <p className="text-sm text-center text-muted-foreground px-4 font-sans">
            Pippo can make mistakes. Check important info.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
