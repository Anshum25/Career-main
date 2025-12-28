import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  BellIcon,
  CheckIcon,
  BriefcaseIcon,
  MessageSquareIcon,
  CalendarIcon,
  UserIcon,
  StarIcon,
  AlertCircleIcon,
  ExternalLinkIcon,
  TrashIcon,
  SettingsIcon,
  Mail,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "react-router-dom";
import { useNotifications } from "@/hooks/useNotifications";
import { useAuth } from "@/hooks/useAuth";

import type { Notification } from '@/lib/types';


export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<
    | "all"
    | "unread"
    | "job_match"
    | "application_update"
    | "interview"
    | "message"
  >("all");

  // Get JWT token from auth context
  // Get JWT token from localStorage
  const token = localStorage.getItem('access') || localStorage.getItem('authToken');
  const {
    notifications,
    loading,
    error,
    markAsRead,
    markAsUnread,
    deleteNotification,
  } = useNotifications(token);

  // Defensive: ensure notifications is always an array
  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  // Normalize notifications to canonical type
  const normalizedNotifications: Notification[] = safeNotifications.map((n: any) => ({
    ...n,
    read: n.read ?? n.is_read,
    createdAt: n.createdAt ? new Date(n.createdAt) : new Date(n.created_at),
    actionUrl: n.actionUrl ?? n.url,
  }));

  const unreadCount = normalizedNotifications.filter((n) => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "job_match":
        return <BriefcaseIcon className="h-4 w-4" />;
      case "application_update":
        return <UserIcon className="h-4 w-4" />;
      case "interview":
        return <CalendarIcon className="h-4 w-4" />;
      case "message":
        return <MessageSquareIcon className="h-4 w-4" />;
      case "achievement":
        return <StarIcon className="h-4 w-4" />;
      case "system":
        return <AlertCircleIcon className="h-4 w-4" />;
      default:
        return <BellIcon className="h-4 w-4" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "job_match":
        return "text-blue-600 bg-blue-50";
      case "application_update":
        return "text-green-600 bg-green-50";
      case "interview":
        return "text-purple-600 bg-purple-50";
      case "message":
        return "text-orange-600 bg-orange-50";
      case "achievement":
        return "text-yellow-600 bg-yellow-50";
      case "system":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const filteredNotifications = normalizedNotifications.filter((notification) => {
    if (filter === "all") return true;
    if (filter === "unread") return !notification.read;
    return notification.type === filter;
  });

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <BellIcon className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs">
              {unreadCount > 99 ? "99+" : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          <div className="flex items-center gap-2">
            {/* Settings dropdown can be implemented here if needed */}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="flex gap-2 px-4 py-2">
          <Button
            variant={filter === 'all' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'unread' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setFilter('unread')}
          >
            Unread
          </Button>
        </div>
        <ScrollArea className="h-80">
          {loading ? (
            <div className="px-4 py-8 text-center text-muted-foreground">Loading...</div>
          ) : error ? (
            <div className="px-4 py-8 text-center text-red-600">{error}</div>
          ) : filteredNotifications.length === 0 ? (
            <div className="px-4 py-8 text-center text-muted-foreground">No notifications</div>
          ) : (
            <div className="divide-y">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className="p-4 flex gap-3 items-start bg-white hover:bg-gray-50 transition"
                >
                  <div className="flex-shrink-0">
                    <span className="inline-flex items-center justify-center rounded-full bg-blue-100 h-8 w-8">
                      <BellIcon className="h-4 w-4 text-blue-600" />
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-sm flex-1">
                        {notification.message}
                      </h4>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(notification.createdAt))} ago
                      </span>
                      <div className="flex items-center gap-1">
                        {notification.actionUrl && (
                          <Button
                            asChild
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <Link
                              to={notification.actionUrl}
                              onClick={() => markAsRead(notification.id)}
                            >
                              <ExternalLinkIcon className="h-3 w-3" />
                            </Link>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() =>
                            notification.read
                              ? markAsUnread(notification.id)
                              : markAsRead(notification.id)
                          }
                        >
                          {notification.read ? (
                            <Mail className="h-3 w-3" />
                          ) : (
                            <CheckIcon className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-red-600"
                          onClick={() => deleteNotification(notification.id)}
                        >
                          <TrashIcon className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        {notifications.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <div className="p-2">
              <Button variant="ghost" className="w-full text-xs" asChild>
                <Link to="/notifications" onClick={() => setIsOpen(false)}>
                  View all notifications
                </Link>
              </Button>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Full page notification center
export default function NotificationPage() {
  // This would be similar to the dropdown but as a full page
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellIcon className="h-6 w-6" />
            Notification Center
          </CardTitle>
          <CardDescription>
            Stay updated with your job search activity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            This would be the full notification center page with more detailed
            view, filtering options, and bulk actions.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
