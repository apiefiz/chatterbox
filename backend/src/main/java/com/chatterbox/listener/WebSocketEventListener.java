package com.chatterbox.listener;

import com.chatterbox.model.ChatMessage;
import com.chatterbox.model.ChatMessageEntity;
import com.chatterbox.model.MessageType;
import com.chatterbox.repository.ChatMessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.time.LocalDateTime;

@Component
@Slf4j
@RequiredArgsConstructor
public class WebSocketEventListener {

    private final SimpMessageSendingOperations messagingTemplate;
    private final ChatMessageRepository chatMessageRepository;

    @EventListener
    public void handleWebSocketDisconnectListener(SessionDisconnectEvent event) {
        StompHeaderAccessor headerAccessor = StompHeaderAccessor.wrap(event.getMessage());
        String username = (String) headerAccessor.getSessionAttributes().get("username");
        
        if (username != null) {
            log.info("User disconnected: {}", username);
            
            ChatMessage chatMessage = ChatMessage.builder()
                    .type(MessageType.LEAVE)
                    .sender(username)
                    .timestamp(LocalDateTime.now())
                    .build();
            
            ChatMessageEntity entity = ChatMessageEntity.builder()
                    .type(chatMessage.getType())
                    .sender(chatMessage.getSender())
                    .timestamp(chatMessage.getTimestamp())
                    .build();
            chatMessageRepository.save(entity);

            messagingTemplate.convertAndSend("/topic/public", chatMessage);
        }
    }
}
