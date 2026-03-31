from channels.middleware import BaseMiddleware
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from urllib.parse import parse_qs


class JWTAuthMiddleware(BaseMiddleware):
    async def __call__(self, scope, receive, send):
        query_string = scope.get('query_string', b'').decode()
        params = parse_qs(query_string)
        token_list = params.get('token', [])
        if token_list:
            scope['user'] = await self.get_user_from_token(token_list[0])
        else:
            scope['user'] = AnonymousUser()
        return await super().__call__(scope, receive, send)

    @database_sync_to_async
    def get_user_from_token(self, token_str):
        from rest_framework_simplejwt.tokens import AccessToken
        from apps.accounts.models import CustomUser
        try:
            token = AccessToken(token_str)
            user_id = token['user_id']
            return CustomUser.objects.get(id=user_id, is_active=True)
        except Exception:
            return AnonymousUser()
