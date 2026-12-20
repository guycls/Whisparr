import React from 'react';
import { Message } from 'App/State/AppState';
import MessageConnector from './MessageConnector';

interface MessagesProps {
  messages: Message[];
}

function Messages({ messages }: MessagesProps) {
  return (
    <>
      {messages.map((message, index) => {
        return <MessageConnector key={message.id} index={index} {...message} />;
      })}
    </>
  );
}

export default Messages;
