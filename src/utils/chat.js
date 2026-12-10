export function isUnreadConversation(conversation) {
  const unreadCount = Number(
    conversation.unreadCount ??
    conversation.UnreadCount ??
    conversation.unreadMessageCount ??
    conversation.UnreadMessageCount ??
    0
  )
  const latestMessageIsRead =
    conversation.latestMessageIsRead ??
    conversation.LatestMessageIsRead

  return (
    conversation.isUnread === true ||
    conversation.IsUnread === true ||
    conversation.unread === true ||
    conversation.Unread === true ||
    conversation.isRead === false ||
    conversation.IsRead === false ||
    latestMessageIsRead === false ||
    unreadCount > 0
  )
}

export function getUnreadConversationCount(conversations) {
  return conversations.filter(isUnreadConversation).length
}
