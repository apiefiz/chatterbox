package com.chatterbox.controller;

import com.chatterbox.model.ChatMessage;
import com.chatterbox.model.ChatMessageEntity;
import com.chatterbox.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "*")
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @MessageMapping("/chat.sendMessage")
    @SendTo("/topic/public")
    public ChatMessage sendMessage(@Payload ChatMessage chatMessage) {
        chatMessage.setTimestamp(LocalDateTime.now());
        
        // Save to database
        ChatMessageEntity entity = ChatMessageEntity.builder()
                .type(chatMessage.getType())
                .content(chatMessage.getContent())
                .sender(chatMessage.getSender())
                .timestamp(chatMessage.getTimestamp())
                .build();
        chatMessageRepository.save(entity);
        
        return chatMessage;
    }

    @MessageMapping("/chat.addUser")
    @SendTo("/topic/public")
    public ChatMessage addUser(@Payload ChatMessage chatMessage, 
                               SimpMessageHeaderAccessor headerAccessor) {
        // Add username in web socket session
        headerAccessor.getSessionAttributes().put("username", chatMessage.getSender());
        chatMessage.setTimestamp(LocalDateTime.now());
        
        // Save join event to db (optional, but good for history)
        ChatMessageEntity entity = ChatMessageEntity.builder()
                .type(chatMessage.getType())
                .content(chatMessage.getContent())
                .sender(chatMessage.getSender())
                .timestamp(chatMessage.getTimestamp())
                .build();
        chatMessageRepository.save(entity);
        
        return chatMessage;
    }
    
    @GetMapping("/api/chat/history")
    public List<ChatMessage> getChatHistory() {
        return chatMessageRepository.findTop50ByOrderByIdDesc().stream()
                .sorted(Comparator.comparing(ChatMessageEntity::getId))
                .map(entity -> ChatMessage.builder()
                        .type(entity.getType())
                        .content(entity.getContent())
                        .sender(entity.getSender())
                        .timestamp(entity.getTimestamp())
                        .build())
                .collect(Collectors.toList());
    }
}
