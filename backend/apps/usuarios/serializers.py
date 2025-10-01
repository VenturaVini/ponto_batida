from rest_framework import serializers
from .models import Usuario


class UsuarioSerializer(serializers.ModelSerializer):
    """Serializer principal para usuários"""
    equipe_nome = serializers.CharField(source='equipe.nome', read_only=True)
    cargo_nome = serializers.CharField(source='cargo.nome', read_only=True)

    class Meta:
        model = Usuario
        fields = [
            'id', 'username', 'password', 'first_name', 'last_name', 'email',
            'tipo', 'cpf', 'matricula', 'equipe', 'equipe_nome', 'cargo', 'cargo_nome',
            'jornada_semanal', 'trabalha_sabado', 'data_admissao', 'is_active', 'created_at'
        ]
        extra_kwargs = {
            'password': {'write_only': True},
            'created_at': {'read_only': True},
            'matricula': {'required': False}  # Matrícula é gerada automaticamente
        }

    def validate_username(self, value):
        """Valida que o username seja apenas minúsculas e seja único"""
        if not value:
            return value

        if value != value.lower():
            raise serializers.ValidationError('O nome de usuário deve conter apenas letras minúsculas.')

        username_lower = value.lower()

        # Valida tamanho mínimo
        if len(username_lower) < 5:
            raise serializers.ValidationError('O nome de usuário deve ter no mínimo 5 caracteres.')

        # Verifica duplicidade apenas se for criação OU se mudou o username na edição
        qs = Usuario.objects.filter(username=username_lower)

        if self.instance:  # Edição
            qs = qs.exclude(pk=self.instance.pk)

        if qs.exists():
            raise serializers.ValidationError(
                'Já existe um usuário cadastrado com este login. Escolha outro.'
            )

        return username_lower

    def validate_cpf(self, value):
        """Valida que o CPF seja único no sistema"""
        if not value:
            raise serializers.ValidationError('CPF é obrigatório.')

        # Remove caracteres especiais do CPF para comparação
        cpf_limpo = ''.join(filter(str.isdigit, value))

        if len(cpf_limpo) != 11:
            raise serializers.ValidationError('CPF deve conter exatamente 11 dígitos.')

        # Verifica duplicidade apenas se for criação OU se mudou o CPF na edição
        qs = Usuario.objects.filter(cpf=cpf_limpo)

        if self.instance:  # Edição
            qs = qs.exclude(pk=self.instance.pk)

        if qs.exists():
            raise serializers.ValidationError(
                'Já existe um usuário cadastrado com este CPF. Cada CPF deve ser único.'
            )

        return cpf_limpo

    def validate_email(self, value):
        """Valida que o email seja único no sistema"""
        if not value:
            return value

        # Verifica duplicidade apenas se for criação OU se mudou o email na edição
        qs = Usuario.objects.filter(email__iexact=value)

        if self.instance:  # Edição
            qs = qs.exclude(pk=self.instance.pk)

        if qs.exists():
            raise serializers.ValidationError(
                'Já existe um usuário cadastrado com este e-mail. Escolha outro.'
            )

        return value.lower()

    def create(self, validated_data):
        """Cria usuário com senha criptografada"""
        password = validated_data.pop('password')
        user = Usuario(**validated_data)
        user.set_password(password)
        user.save()
        return user

    def update(self, instance, validated_data):
        """Atualiza usuário, criptografando senha se fornecida"""
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance


class UsuarioListSerializer(serializers.ModelSerializer):
    """Serializer simplificado para listagem"""
    equipe_nome = serializers.CharField(source='equipe.nome', read_only=True)
    nome_completo = serializers.SerializerMethodField()

    class Meta:
        model = Usuario
        fields = [
            'id', 'username', 'nome_completo', 'matricula',
            'tipo', 'equipe_nome', 'is_active'
        ]

    def get_nome_completo(self, obj):
        return obj.get_full_name()


class AlterarSenhaSerializer(serializers.Serializer):
    """Serializer para alteração de senha"""
    senha_atual = serializers.CharField(required=True, write_only=True)
    nova_senha = serializers.CharField(required=True, write_only=True)
    confirmar_senha = serializers.CharField(required=True, write_only=True)

    def validate(self, attrs):
        if attrs['nova_senha'] != attrs['confirmar_senha']:
            raise serializers.ValidationError({
                'confirmar_senha': 'As senhas não coincidem.'
            })
        return attrs
